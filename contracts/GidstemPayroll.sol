// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IERC20 {
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function transfer(address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

/// @title GidstemPayroll
/// @notice Streaming payroll in QUSDC (6 decimals). Employer funds a stream;
///         employee accrues per-second and withdraws anytime. A fee (bps) is
///         deducted on withdrawal and sent to the treasury.
contract GidstemPayroll {
    IERC20 public immutable qusdc;
    address public treasury;
    uint256 public feeBps; // e.g. 50 = 0.5%
    uint256 public constant BPS_DENOMINATOR = 10_000;

    address public owner;

    struct Stream {
        address employer;
        address employee;
        uint256 ratePerSecond; // QUSDC units per second (6 decimals)
        uint256 startTime;
        uint256 endTime;       // 0 = open-ended
        uint256 lastWithdrawn; // accrued amount already withdrawn (gross)
        uint256 funded;        // total deposited by employer
        bool    closed;
    }

    uint256 public nextStreamId;
    mapping(uint256 => Stream) public streams;
    mapping(address => uint256[]) public employerStreams;
    mapping(address => uint256[]) public employeeStreams;

    // ---- Traction counters (dashboard) ----
    uint256 public totalStreamsCreated;
    uint256 public totalWithdrawals;
    uint256 public totalVolumeWithdrawn; // gross QUSDC withdrawn
    uint256 public totalFeesCollected;
    uint256 public totalEmployers;
    uint256 public totalEmployees;
    mapping(address => bool) public isEmployer;
    mapping(address => bool) public isEmployee;

    event StreamCreated(
        uint256 indexed streamId,
        address indexed employer,
        address indexed employee,
        uint256 ratePerSecond,
        uint256 startTime,
        uint256 endTime,
        uint256 funded
    );
    event Withdrawn(uint256 indexed streamId, address indexed employee, uint256 gross, uint256 fee, uint256 net);
    event StreamClosed(uint256 indexed streamId, uint256 refundedToEmployer);
    event FeeUpdated(uint256 oldBps, uint256 newBps);
    event TreasuryUpdated(address oldTreasury, address newTreasury);

    modifier onlyOwner() {
        require(msg.sender == owner, "not owner");
        _;
    }

    constructor(address _qusdc, address _treasury, uint256 _feeBps) {
        require(_qusdc != address(0), "qusdc=0");
        require(_treasury != address(0), "treasury=0");
        require(_feeBps <= 1000, "fee too high"); // max 10%
        qusdc = IERC20(_qusdc);
        treasury = _treasury;
        feeBps = _feeBps;
        owner = msg.sender;
    }

    function setFeeBps(uint256 _feeBps) external onlyOwner {
        require(_feeBps <= 1000, "fee too high");
        emit FeeUpdated(feeBps, _feeBps);
        feeBps = _feeBps;
    }

    function setTreasury(address _treasury) external onlyOwner {
        require(_treasury != address(0), "treasury=0");
        emit TreasuryUpdated(treasury, _treasury);
        treasury = _treasury;
    }

    /// @notice Create a stream. Employer must approve this contract for `funded` first.
    function createStream(
        address employee,
        uint256 ratePerSecond,
        uint256 startTime,
        uint256 endTime,
        uint256 funded
    ) external returns (uint256 streamId) {
        require(employee != address(0) && employee != msg.sender, "bad employee");
        require(ratePerSecond > 0, "rate=0");
        require(startTime + 1 days >= block.timestamp, "start too far in past");
        require(endTime == 0 || endTime > startTime, "bad end");
        require(funded > 0, "funded=0");
        // Sanity: funded must cover at least the rate for the whole bounded stream
        if (endTime > 0) {
            require(funded >= (endTime - startTime) * ratePerSecond, "underfunded");
        }

        require(qusdc.transferFrom(msg.sender, address(this), funded), "funding failed");

        streamId = nextStreamId++;
        streams[streamId] = Stream({
            employer: msg.sender,
            employee: employee,
            ratePerSecond: ratePerSecond,
            startTime: startTime,
            endTime: endTime,
            lastWithdrawn: 0,
            funded: funded,
            closed: false
        });

        employerStreams[msg.sender].push(streamId);
        employeeStreams[employee].push(streamId);

        totalStreamsCreated++;
        if (!isEmployer[msg.sender]) { isEmployer[msg.sender] = true; totalEmployers++; }
        if (!isEmployee[employee])   { isEmployee[employee] = true; totalEmployees++; }

        emit StreamCreated(streamId, msg.sender, employee, ratePerSecond, startTime, endTime, funded);
    }

    /// @notice Gross accrued-but-unwithdrawn amount at `now`.
    function accrued(uint256 streamId) public view returns (uint256) {
        Stream storage s = streams[streamId];
        if (s.closed) return 0;
        uint256 nowTs = block.timestamp;
        if (nowTs <= s.startTime) return 0;
        uint256 effectiveEnd = (s.endTime == 0 || nowTs < s.endTime) ? nowTs : s.endTime;
        uint256 totalAccrued = (effectiveEnd - s.startTime) * s.ratePerSecond;
        if (totalAccrued > s.funded) totalAccrued = s.funded;
        if (totalAccrued <= s.lastWithdrawn) return 0;
        return totalAccrued - s.lastWithdrawn;
    }

    /// @notice Employee withdraws accrued QUSDC. Fee is taken from the gross amount.
    function withdraw(uint256 streamId) external {
        Stream storage s = streams[streamId];
        require(msg.sender == s.employee, "not employee");
        uint256 gross = accrued(streamId);
        require(gross > 0, "nothing to withdraw");

        s.lastWithdrawn += gross;

        uint256 fee = (gross * feeBps) / BPS_DENOMINATOR;
        uint256 net = gross - fee;

        if (fee > 0) {
            require(qusdc.transfer(treasury, fee), "fee transfer failed");
            totalFeesCollected += fee;
        }
        require(qusdc.transfer(s.employee, net), "payout failed");

        totalWithdrawals++;
        totalVolumeWithdrawn += gross;
        emit Withdrawn(streamId, s.employee, gross, fee, net);
    }

    /// @notice Employer closes stream; unaccrued remainder is refunded.
        function closeStream(uint256 streamId) external {
        Stream storage s = streams[streamId];
        require(msg.sender == s.employer, "not employer");
        require(!s.closed, "closed");

        uint256 pending = accrued(streamId); // gross owed to employee now
        s.closed = true;

        if (pending > 0) {
            s.lastWithdrawn += pending;
            uint256 fee = (pending * feeBps) / BPS_DENOMINATOR;
            uint256 net = pending - fee;
            if (fee > 0) {
                require(qusdc.transfer(treasury, fee), "fee transfer failed");
                totalFeesCollected += fee;
            }
            require(qusdc.transfer(s.employee, net), "pending payout failed");
            totalWithdrawals++;
            totalVolumeWithdrawn += pending;
            emit Withdrawn(streamId, s.employee, pending, fee, net);
        }

        uint256 remaining = s.funded - s.lastWithdrawn;
        if (remaining > 0) {
            require(qusdc.transfer(s.employer, remaining), "refund failed");
        }
        emit StreamClosed(streamId, remaining);
    }

    function employerStreamCount(address e) external view returns (uint256) { return employerStreams[e].length; }
    function employeeStreamCount(address e) external view returns (uint256) { return employeeStreams[e].length; }
}