const { ethers } = require("hardhat");

async function main() {
  console.log("=== NETWORK DEBUG ANALYSIS ===\n");
  
  try {
    // Check network connection
    const network = await ethers.provider.getNetwork();
    console.log("📡 Network Info:");
    console.log("   Name:", network.name);
    console.log("   Chain ID:", network.chainId.toString());
    console.log("");
    
    // Check block number
    const blockNumber = await ethers.provider.getBlockNumber();
    console.log("📦 Blockchain State:");
    console.log("   Current Block:", blockNumber);
    console.log("");
    
    // Check if we can get accounts
    const [deployer] = await ethers.getSigners();
    console.log("👤 Deployer Account:");
    console.log("   Address:", deployer.address);
    
    const balance = await ethers.provider.getBalance(deployer.address);
    console.log("   ETH Balance:", ethers.formatEther(balance));
    console.log("");
    
    // Check contract addresses from deployment file
    const fs = require("fs");
    let deploymentInfo = null;
    
    try {
      const deploymentData = fs.readFileSync("./deployment-local.json", "utf8");
      deploymentInfo = JSON.parse(deploymentData);
      console.log("📋 Expected Contract Addresses (from deployment-local.json):");
      console.log("   eETH:", deploymentInfo.contracts.eETH);
      console.log("   USDT:", deploymentInfo.contracts.USDT);
      console.log("   Vault:", deploymentInfo.contracts.EethOptionsVault);
      console.log("   Deployed by:", deploymentInfo.deployer);
      console.log("   Timestamp:", deploymentInfo.timestamp);
      console.log("");
    } catch (error) {
      console.log("❌ No deployment-local.json found or invalid format");
      console.log("");
    }
    
    // Check if contracts exist at expected addresses
    if (deploymentInfo) {
      console.log("🔍 Contract Existence Check:");
      
      const eethCode = await ethers.provider.getCode(deploymentInfo.contracts.eETH);
      const usdtCode = await ethers.provider.getCode(deploymentInfo.contracts.USDT);
      const vaultCode = await ethers.provider.getCode(deploymentInfo.contracts.EethOptionsVault);
      
      console.log("   eETH Contract:", eethCode !== "0x" ? "✅ DEPLOYED" : "❌ NOT DEPLOYED");
      console.log("   USDT Contract:", usdtCode !== "0x" ? "✅ DEPLOYED" : "❌ NOT DEPLOYED");
      console.log("   Vault Contract:", vaultCode !== "0x" ? "✅ DEPLOYED" : "❌ NOT DEPLOYED");
      console.log("");
      
      if (eethCode === "0x" && usdtCode === "0x" && vaultCode === "0x") {
        console.log("🚨 ROOT CAUSE IDENTIFIED:");
        console.log("   All contracts show as NOT DEPLOYED");
        console.log("   This means either:");
        console.log("   1. Contracts were never deployed to this network instance");
        console.log("   2. Hardhat network was restarted (state reset)");
        console.log("   3. Wrong network or RPC endpoint");
        console.log("");
      }
    }
    
    // Check recent transactions
    if (blockNumber > 0) {
      console.log("📊 Recent Blockchain Activity:");
      const latestBlock = await ethers.provider.getBlock(blockNumber);
      console.log("   Latest Block Hash:", latestBlock.hash);
      console.log("   Block Timestamp:", new Date(latestBlock.timestamp * 1000).toISOString());
      console.log("   Transactions in Block:", latestBlock.transactions.length);
    } else {
      console.log("⚠️  Block number is 0 - This indicates a fresh/reset network");
    }
    
  } catch (error) {
    console.error("❌ Network connection error:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
