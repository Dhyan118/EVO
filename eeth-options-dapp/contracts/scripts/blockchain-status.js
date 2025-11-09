const { ethers } = require("hardhat");

async function main() {
  console.log("=== BLOCKCHAIN STATUS & TRANSACTIONS ===\n");
  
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
  
  // Contract addresses
  const contracts = {
    eETH: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
    USDT: "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
    Vault: "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0"
  };
  
  console.log("📋 Contract Addresses:");
  console.log("   eETH Token:", contracts.eETH);
  console.log("   USDT Token:", contracts.USDT);
  console.log("   Options Vault:", contracts.Vault);
  console.log("");
  
  // Recent blocks and transactions
  console.log("🔗 Recent Blocks & Transactions:");
  console.log("─".repeat(80));
  
  const blocksToCheck = Math.min(blockNumber, 10); // Check last 10 blocks or all if less
  
  for (let i = blockNumber; i > blockNumber - blocksToCheck; i--) {
    try {
      const block = await provider.getBlock(i, true); // true = include transactions
      
      if (block) {
        const timestamp = new Date(block.timestamp * 1000);
        console.log(`📦 Block #${block.number}`);
        console.log(`   Hash: ${block.hash}`);
        console.log(`   Time: ${timestamp.toLocaleString()}`);
        console.log(`   Transactions: ${block.transactions.length}`);
        
        if (block.transactions.length > 0) {
          console.log("   📝 Transactions:");
          
          for (let j = 0; j < block.transactions.length; j++) {
            const tx = block.transactions[j];
            
            // Get transaction receipt for more details
            const receipt = await provider.getTransactionReceipt(tx.hash);
            
            console.log(`      ${j + 1}. Hash: ${tx.hash}`);
            console.log(`         From: ${tx.from}`);
            console.log(`         To: ${tx.to || 'Contract Creation'}`);
            console.log(`         Value: ${ethers.formatEther(tx.value || 0)} ETH`);
            console.log(`         Gas Used: ${receipt ? receipt.gasUsed.toString() : 'N/A'}`);
            console.log(`         Status: ${receipt ? (receipt.status === 1 ? '✅ Success' : '❌ Failed') : 'Pending'}`);
            
            // Check if it's related to our contracts
            if (tx.to && Object.values(contracts).includes(tx.to.toLowerCase())) {
              const contractName = Object.keys(contracts).find(key => 
                contracts[key].toLowerCase() === tx.to.toLowerCase()
              );
              console.log(`         🎯 Contract: ${contractName}`);
            }
            
            // Check if it involves your account
            if (tx.from === yourAccount || tx.to === yourAccount) {
              console.log(`         👤 Your Account Involved`);
            }
            
            console.log("");
          }
        }
        console.log("─".repeat(40));
      }
    } catch (error) {
      console.log(`   ❌ Error fetching block ${i}:`, error.message);
    }
  }
  
  // Summary stats
  console.log("\n📊 Summary:");
  console.log(`   Total Blocks: ${blockNumber}`);
  
  // Count total transactions in recent blocks
  let totalTxs = 0;
  for (let i = blockNumber; i > Math.max(0, blockNumber - blocksToCheck); i--) {
    try {
      const block = await provider.getBlock(i);
      if (block) {
        totalTxs += block.transactions.length;
      }
    } catch (error) {
      // Skip errors
    }
  }
  
  console.log(`   Recent Transactions (last ${blocksToCheck} blocks): ${totalTxs}`);
  console.log(`   Your Balance: ${ethers.formatEther(yourBalance)} ETH`);
  
  // Check if contracts have any balance
  console.log("\n💼 Contract Balances:");
  for (const [name, address] of Object.entries(contracts)) {
    try {
      const balance = await provider.getBalance(address);
      console.log(`   ${name}: ${ethers.formatEther(balance)} ETH`);
    } catch (error) {
      console.log(`   ${name}: Error checking balance`);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Error:", error);
    process.exit(1);
  });
