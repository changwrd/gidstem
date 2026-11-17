// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IQieId {
    function balanceOf(address owner) external view returns (uint256);
}

/// @title GidstemPayslip
/// @notice Hash-only payslip attestations. Amounts are never stored on-chain;
///         only keccak256(amount, period, salt) is public. `hasQieName` is an
///         optional identity tag (NOT KYC) snapshotted at issuance.
contract GidstemPayslip {
    IQieId public immutable qieId;
    address public immutable payroll; // authorized issuer (GidstemPayroll)
    address public owner;

    struct Payslip {
        address employer;
        address employee;
        uint256 period;      // e.g. 202611
        bytes32 payslipHash; // keccak256(abi.encode(amount, period, salt)) computed off-chain
        bool    hasQieName;  // snapshot: employee holds a .qie name at issuance
        uint256 issuedAt;
    }

    uint256 public nextPayslipId;
    mapping(uint256 => Payslip) public payslips;
    mapping(address => uint256[]) public employeePayslips;
    mapping(address => uint256[]) public employerPayslips;

    // Traction
    uint256 public totalPayslipsIssued;
    uint256 public totalEmployeesWithPayslips;
    mapping(address => bool) public hasPayslip;

    event PayslipIssued(
        uint256 indexed payslipId,
        address indexed employer,
        address indexed employee,
        uint256 period,
        bytes32 payslipHash,
        bool hasQieName
    );

    modifier onlyPayroll() {
        require(msg.sender == payroll, "only payroll");
        _;
    }
    modifier onlyOwner() {
        require(msg.sender == owner, "not owner");
        _;
    }

    constructor(address _qieId, address _payroll) {
        require(_qieId != address(0), "qieId=0");
        require(_payroll != address(0), "payroll=0");
        qieId = IQieId(_qieId);
        payroll = _payroll;
        owner = msg.sender;
    }

    /// @notice Issue a payslip commitment. Called by GidstemPayroll (or owner for demos).
    function issuePayslip(
        address employer,
        address employee,
        uint256 period,
        bytes32 payslipHash
    ) external returns (uint256 payslipId) {
        require(msg.sender == payroll || msg.sender == owner, "not authorized");
        require(employee != address(0), "employee=0");
        require(payslipHash != bytes32(0), "hash=0");

        bool hasName = false;
        try qieId.balanceOf(employee) returns (uint256 bal) {
            hasName = bal > 0;
        } catch {
            hasName = false; // fail-safe: QIE ID issues must never block issuance
        }

        payslipId = nextPayslipId++;
        payslips[payslipId] = Payslip({
            employer: employer,
            employee: employee,
            period: period,
            payslipHash: payslipHash,
            hasQieName: hasName,
            issuedAt: block.timestamp
        });

        employeePayslips[employee].push(payslipId);
        employerPayslips[employer].push(payslipId);

        totalPayslipsIssued++;
        if (!hasPayslip[employee]) { hasPayslip[employee] = true; totalEmployeesWithPayslips++; }

        emit PayslipIssued(payslipId, employer, employee, period, payslipHash, hasName);
    }

    function employeePayslipCount(address e) external view returns (uint256) { return employeePayslips[e].length; }
    function employerPayslipCount(address e) external view returns (uint256) { return employerPayslips[e].length; }
}