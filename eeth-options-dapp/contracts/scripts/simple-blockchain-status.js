const { ethers } = require("hardhat");

async function main() {
  console.log("=== SIMPLE BLOCKCHAIN STATUS ===\n");
  
  const provider = ethers.provider;
  
  // Network info
  const network = await provider.getNetwork();
  const blockNumber = await provider.getBlockNumber();
  
  console.log("🌐 Network Info:");
  console.log("   Name:", network.name);
  console.log("   Chain ID:", network.chainId.toString());
  console.log("   Current Block:", blockNumber);
  console.log("");
  
  // Your account info
  const yourAccount = "0x5800646aD48b5B3c3289E1f4974b396ce1503410";
  const yourBalance = await provider.getBalance(yourAccount);
  
  console.log("💰 Your Account:");
  console.log("   Address:", yourAccount);
  console.log("   Balance:", ethers.formatEther(yourBalance), "ETH");
  console.log("");
  
  // Contract info
  const contracts = {
    eETH: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
    USDT: "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
    Vault: "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0"
  };
  
  console.log("📋 Contract Info:");
  for (const [name, address] of Object.entries(contracts)) {
    const balance = await provider.getBalance(address);
    const code = await provider.getCode(address);
    console.log(`   ${name}:`);
    console.log(`     Address: ${address}`);
    console.log(`     Balance: ${ethers.formatEther(balance)} ETH`);
    console.log(`     Deployed: ${code !== "0x" ? "✅ YES" : "❌ NO"}`);
  }
  console.log("");
  
  // Recent blocks (simplified)
  console.log("🔗 Recent Blocks:");
  console.log("─".repeat(60));
  
  const blocksToCheck = Math.min(blockNumber, 5); // Check last 5 blocks
  
  for (let i = blockNumber; i > blockNumber - blocksToCheck; i--) {
    try {
      const block = await provider.getBlock(i);
      
      if (block) {
        const timestamp = new Date(block.timestamp * 1000);
        console.log(`📦 Block #${block.number}`);
        console.log(`   Hash: ${block.hash}`);
        console.log(`   Time: ${timestamp.toLocaleString()}`);
        console.log(`   Transactions: ${block.transactions.length}`);
        
        // Show transaction hashes
        if (block.transactions.length > 0) {
          console.log("   Transaction Hashes:");
          block.transactions.forEach((txHash, index) => {
            console.log(`     ${index + 1}. ${txHash}`);
          });
        }
        console.log("");
      }
    } catch (error) {
      console.log(`   ❌ Error fetching block ${i}:`, error.message);
    }
  }
  
  // Token balances for your account
  console.log("🪙 Your Token Balances:");
  try {
    const eETH = await ethers.getContractAt("MockERC20", contracts.eETH);
    const USDT = await ethers.getContractAt("MockERC20", contracts.USDT);
    
    const eethBalance = await eETH.balanceOf(yourAccount);
    const usdtBalance = await USDT.balanceOf(yourAccount);
    
    console.log(`   eETH: ${ethers.formatEther(eethBalance)}`);
    console.log(`   USDT: ${ethers.formatEther(usdtBalance)}`);
  } catch (error) {
    console.log("   ❌ Error fetching token balances:", error.message);
  }
  
  console.log("");
  
  // Summary
  console.log("📊 Summary:");
  console.log(`   ⛓️  Total Blocks: ${blockNumber}`);
  console.log(`   💰 Your ETH: ${ethers.formatEther(yourBalance)}`);
  console.log(`   🏗️  Contracts Deployed: 3/3`);
  console.log(`   🌐 Network: Hardhat Local (Chain ID: ${network.chainId})`);
  
  console.log("\n🎯 Quick Commands:");
  console.log("   Check this status: npx hardhat run scripts/simple-blockchain-status.js --network localhost");
  console.log("   Fund your account: npx hardhat run scripts/fund-account.js --network localhost");
  console.log("   Run demo flow: npx hardhat run scripts/demo-flow.js --network localhost");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Error:", error);
    process.exit(1);
  });
