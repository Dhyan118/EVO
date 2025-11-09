const { ethers } = require("hardhat");

async function main() {
  console.log("=== Available Test Accounts ===\n");
  
  const accounts = await ethers.getSigners();
  
  for (let i = 0; i < Math.min(accounts.length, 10); i++) {
    const account = accounts[i];
    const balance = await account.provider.getBalance(account.address);
    
    console.log(`Account ${i}:`);
    console.log(`  Address: ${account.address}`);
    console.log(`  Balance: ${ethers.formatEther(balance)} ETH`);
    console.log(`  Private Key: Available in Hardhat node output`);
    console.log("");
  }
  
  console.log("💡 You can import any of these accounts into MetaMask using their private keys");
  console.log("💡 Or provide your address and I'll send you ETH from Account 0");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
