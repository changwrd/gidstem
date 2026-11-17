// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract MockQieId {
    mapping(address => uint256) public balanceOf;
    function setBalance(address owner, uint256 n) external { balanceOf[owner] = n; }
}