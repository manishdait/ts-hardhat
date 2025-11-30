//SPDX-License-Identifier: MIT
pragma solidity ^0.8;

/**
 * @title A contract to demonstrate funding
 * @author Manish Dair
 * @notice The contract is demo contract to demonstrare funding
 */
contract FundMe {
    address private /* immutable */ owner;

    constructor() {
        owner = msg.sender;
    }

    function pay() public payable {
        require(msg.value > 0, "Amount must be greater than 0");
    }

    function withdraw() public isOwner {
        require(address(this).balance > 0, "Balance is zero");
        
        (bool success, ) = payable(msg.sender).call{value: address(this).balance}("");
        require(success, "Transfer failed");
    }

    function getBalance() public view returns(uint256) {
        return address(this).balance;
    }

    function getOwner() public view returns(address) {
        return owner;
    }

    modifier isOwner() {
        require(msg.sender == owner, "Access Deniend");
        _;
    }
}
