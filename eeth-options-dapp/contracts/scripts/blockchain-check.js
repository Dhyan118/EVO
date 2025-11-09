const { ethers } = require("hardhat");

async function main() {
  console.log("=== BLOCKCHAIN STATUS CHECK ===\n");
  
  const [deployer] = await ethers.getSigners();
  const provider = deployer.provider;
  
  // Network info
  const network = await provider.getNetwork();
  console.log("🌐 Network Info:");
  console.log("   Name:", network.name);
  console.log("   Chain ID:", network.chainId.toString());
  console.log("   Block Number:", await provider.getBlockNumber());
  console.log("");
  
  // Your account
  const yourAccount = "0x5800646aD48b5B3c3289E1f4974b396ce1503410";
  const yourBalance = await provider.getBalance(yourAccount);
  console.log("💰 Your Account:");
  console.log("   Address:", yourAccount);
  console.log("   Balance:", ethers.formatEther(yourBalance), "ETH");
  console.log("");
  
  // Deployer account (for reference)
  const deployerBalance = await provider.getBalance(deployer.address);
  console.log("🔧 Deployer Account:");
  console.log("   Address:", deployer.address);
  console.log("   Balance:", ethers.formatEther(deployerBalance), "ETH");
  console.log("");
  
  // Contract addresses
  console.log("📋 Deployed Contracts:");
  console.log("   eETH Token:", "0x5FbDB2315678afecb367f032d93F642f64180aa3");
  console.log("   USDT Token:", "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512");
  console.log("   Options Vault:", "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0");
  console.log("");
  
  // Check if contracts exist
  const eethCode = await provider.getCode("0x5FbDB2315678afecb367f032d93F642f64180aa3");
  const usdtCode = await provider.getCode("0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512");
  const vaultCode = await provider.getCode("0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0");
  
  console.log("✅ Contract Status:");
  console.log("   eETH deployed:", eethCode !== "0x" ? "YES" : "NO");
  console.log("   USDT deployed:", usdtCode !== "0x" ? "YES" : "NO");
  console.log("   Vault deployed:", vaultCode !== "0x" ? "YES" : "NO");
  console.log("");
  
  // Recent transactions
  const latestBlock = await provider.getBlock("latest");
  console.log("🔗 Latest Block:");
  console.log("   Number:", latestBlock.number);
  console.log("   Hash:", latestBlock.hash);
  console.log("   Transactions:", latestBlock.transactions.length);
  console.log("   Timestamp:", new Date(latestBlock.timestamp * 1000).toLocaleString());
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Error:", error.message);
    process.exit(1);
  });
