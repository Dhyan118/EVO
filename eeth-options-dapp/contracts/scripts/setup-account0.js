const { ethers } = require("hardhat");

async function main() {
  console.log("Setting up Account 0 with additional tokens...");
  
  const [deployer] = await ethers.getSigners();
  
  // Contract addresses from deployment
  const EETH_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
  const USDT_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
  const VAULT_ADDRESS = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";
  
  // Get contract instances
  const eETH = await ethers.getContractAt("MockERC20", EETH_ADDRESS);
  const USDT = await ethers.getContractAt("MockERC20", USDT_ADDRESS);
  
  console.log("Account 0 Address:", deployer.address);
  console.log("Account 0 Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80");
  
  // Mint additional tokens to make it match the expected amounts
  console.log("Minting additional 9 eETH (total will be 10)...");
  const eethTx = await eETH.mint(deployer.address, ethers.parseEther("9"));
  await eethTx.wait();
  console.log("✅ Minted additional 9 eETH");
  
  // Mint additional USDT to make it 17,730 total
  console.log("Minting additional 16,730 USDT (total will be 17,730)...");
  const usdtTx = await USDT.mint(deployer.address, ethers.parseEther("16730"));
  await usdtTx.wait();
  console.log("✅ Minted additional 16,730 USDT");
  
  // Fund vault with USDT for premium payments
  console.log("Funding vault with 100,000 USDT...");
  const vaultTx = await USDT.mint(VAULT_ADDRESS, ethers.parseEther("100000"));
  await vaultTx.wait();
  console.log("✅ Funded vault with 100,000 USDT");
  
  console.log("\n=== Account 0 Setup Complete ===");
  console.log("Address:", deployer.address);
  console.log("Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80");
  console.log("\n💡 Import this account into MetaMask:");
  console.log("1. Add Hardhat Network (RPC: http://127.0.0.1:8545, Chain ID: 31337)");
  console.log("2. Import account with the private key above");
  console.log("3. Visit http://localhost:3000 and connect wallet");
  console.log("4. You should see your ETH, eETH, and USDT balances!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
