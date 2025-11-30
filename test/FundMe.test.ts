import type { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/types";
import type { FundMe } from "../types/ethers-contracts/index.js";

import { network } from "hardhat"
import { FundMe__factory } from "../types/ethers-contracts/index.js";
import { assert, expect } from "chai";
import { ethers } from "ethers";

describe('FundeMe', async function () {
  let signers: HardhatEthersSigner[];
  let fundMe: FundMe;

  this.beforeEach(async function () {
    const { ethers } = await network.connect();

    signers = await ethers.getSigners();
    const contractFactory: FundMe__factory = await ethers.getContractFactory('FundMe', signers[0]);
    fundMe = await contractFactory.deploy();
  });
  
  describe('constuctor()', async function () {
    it('should set the internal parameters.', async function () {
      const currentOwner = await fundMe.getOwner();
      const expected = signers[0].address;
      assert.equal(currentOwner, expected);
    });
  });

  describe('pay()', async function () {
    it('should add to balance if value greater than zero.', async function () {
      await fundMe.pay({value: ethers.parseEther('1')});
      const balance = await fundMe.getBalance();
      assert.equal(balance.toString(), ethers.parseEther('1').toString());
    });

    it('should raise error if value is zero.', async function () {
      await expect(fundMe.pay({value: ethers.parseEther('0')})).to.be
      .revertedWith('Amount must be greater than 0');
    });
  });

  describe('getBalance()', async function () {
    it('should get default balance as zero.', async function () {
      const balance = await fundMe.getBalance();
      assert.equal(balance.toString(), '0');
    });

    it('should get balance after funding some amount.', async function () {
      const value = ethers.parseEther('1');
      await fundMe.pay({value: value});

      const balance = await fundMe.getBalance();
      assert.equal(balance.toString(), value.toString());
    });
  });

  describe('withdraw()', async function () {
    it('should withdraw amount from contract.', async function () {
      const value = ethers.parseEther('1');
      await fundMe.pay({value: value});

      const initBalance = await fundMe.getBalance();
      assert.equal(initBalance.toString(), value.toString());

      await fundMe.withdraw();

      const afterBalance = await fundMe.getBalance();
      assert.equal(afterBalance.toString(), "0");
    });

    it('should raise error if the balnance is zero.', async function () {
      await expect(fundMe.withdraw()).to.be.revertedWith('Balance is zero')
    });

    it('should raise error if the signer is not owner.', async function () {
      await expect(fundMe.connect(signers[1]).withdraw())
        .to.be.revertedWith('Access Deniend')
    });
  });
})