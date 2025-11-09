const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying contracts to local blockchain...");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await deployer.provider.getBalance(deployer.address)).toString());

  // Deploy MockERC20 for eETH
  const MockERC20 = await ethers.getContractFactory("MockERC20");
  const eETH = await MockERC20.deploy("Ether.fi Staked ETH", "eETH");
  await eETH.waitForDeployment();
  console.log("eETH deployed to:", await eETH.getAddress());

  // Deploy MockERC20 for USDT
  const USDT = await MockERC20.deploy("Tether USD", "USDT");
  await USDT.waitForDeployment();
  console.log("USDT deployed to:", await USDT.getAddress());

  // Deploy EethOptionsVault
  const EethOptionsVault = await ethers.getContractFactory("EethOptionsVault");
  const vault = await EethOptionsVault.deploy(
    await eETH.getAddress(),
    await USDT.getAddress()
  );
  await vault.waitForDeployment();
  console.log("EethOptionsVault deployed to:", await vault.getAddress());

  // Mint some tokens for testing
  const mintAmount = ethers.parseEther("1000");
  await eETH.mint(deployer.address, mintAmount);
  await USDT.mint(deployer.address, mintAmount);
  
  console.log("Minted 1000 eETH and 1000 USDT to deployer");

  // Save deployment addresses
  const deploymentInfo = {
    network: "localhost",
    chainId: 31337,
    contracts: {
      eETH: await eETH.getAddress(),
      USDT: await USDT.getAddress(),
      EethOptionsVault: await vault.getAddress()
    },
    deployer: deployer.address,
    timestamp: new Date().toISOString()
  };

  const fs = require("fs");
  fs.writeFileSync(
    "./deployment-local.json",
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("\n=== Deployment Summary ===");
  console.log("Network: localhost (Hardhat)");
  console.log("Chain ID: 31337");
  console.log("eETH:", await eETH.getAddress());
  console.log("USDT:", await USDT.getAddress());
  console.log("EethOptionsVault:", await vault.getAddress());
  console.log("\nDeployment info saved to deployment-local.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
