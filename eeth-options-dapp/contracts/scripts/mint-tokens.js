const { ethers } = require("hardhat");

async function main() {
  console.log("Minting tokens for target account...");
  
  const [deployer] = await ethers.getSigners();
  const targetAccount = "0x5800646aD48b5B3c3289E1f4974b396ce1503410";
  
  // Contract addresses from deployment
  const EETH_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
  const USDT_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
  const VAULT_ADDRESS = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";
  
  // Get contract instances
  const eETH = await ethers.getContractAt("MockERC20", EETH_ADDRESS);
  const USDT = await ethers.getContractAt("MockERC20", USDT_ADDRESS);
  
  console.log("Target account:", targetAccount);
  console.log("Deployer:", deployer.address);
  
  // Mint 10 eETH to target account
  console.log("Minting 10 eETH...");
  const eethTx = await eETH.mint(targetAccount, ethers.parseEther("10"));
  await eethTx.wait();
  console.log("✅ Minted 10 eETH");
  
  // Mint 17,730 USDT to target account (as mentioned in SETUP_COMPLETE.md)
  console.log("Minting 17,730 USDT...");
  const usdtTx = await USDT.mint(targetAccount, ethers.parseEther("17730"));
  await usdtTx.wait();
  console.log("✅ Minted 17,730 USDT");
  
  // Fund vault with USDT for premium payments
  console.log("Funding vault with 100,000 USDT...");
  const vaultTx = await USDT.mint(VAULT_ADDRESS, ethers.parseEther("100000"));
  await vaultTx.wait();
  console.log("✅ Funded vault with 100,000 USDT");
  
  // Check balances
  console.log("\n=== Balance Check ===");
  const ethBalance = await ethers.provider.getBalance(targetAccount);
  const eethBalance = await eETH.balanceOf(targetAccount);
  const usdtBalance = await USDT.balanceOf(targetAccount);
  const vaultUsdtBalance = await USDT.balanceOf(VAULT_ADDRESS);
  
  console.log("Target Account Balances:");
  console.log("  ETH:", ethers.formatEther(ethBalance));
  console.log("  eETH:", ethers.formatEther(eethBalance));
  console.log("  USDT:", ethers.formatEther(usdtBalance));
  console.log("\nVault USDT Balance:", ethers.formatEther(vaultUsdtBalance));
  
  console.log("\n✅ Setup complete! Frontend should now show correct balances.");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
