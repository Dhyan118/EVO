const { ethers } = require("hardhat");

async function main() {
  console.log("=== Account 0 Balance Check ===");
  
  const [deployer] = await ethers.getSigners();
  const account0 = deployer.address;
  
  // Contract addresses
  const EETH_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
  const USDT_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
  const VAULT_ADDRESS = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";
  
  console.log("Account 0 Address:", account0);
  console.log("Network:", await ethers.provider.getNetwork());
  console.log("Block Number:", await ethers.provider.getBlockNumber());
  
  try {
    // Check ETH balance
    const ethBalance = await ethers.provider.getBalance(account0);
    console.log("ETH Balance:", ethers.formatEther(ethBalance));
    
    // Check if contracts exist
    const eethCode = await ethers.provider.getCode(EETH_ADDRESS);
    const usdtCode = await ethers.provider.getCode(USDT_ADDRESS);
    const vaultCode = await ethers.provider.getCode(VAULT_ADDRESS);
    
    console.log("\nContract Status:");
    console.log("eETH Contract Deployed:", eethCode !== "0x");
    console.log("USDT Contract Deployed:", usdtCode !== "0x");
    console.log("Vault Contract Deployed:", vaultCode !== "0x");
    
    if (eethCode !== "0x") {
      const eETH = await ethers.getContractAt("MockERC20", EETH_ADDRESS);
      try {
        const eethBalance = await eETH.balanceOf(account0);
        console.log("eETH Balance:", ethers.formatEther(eethBalance));
      } catch (error) {
        console.log("eETH Balance: Error -", error.message);
      }
    }
    
    if (usdtCode !== "0x") {
      const USDT = await ethers.getContractAt("MockERC20", USDT_ADDRESS);
      try {
        const usdtBalance = await USDT.balanceOf(account0);
        console.log("USDT Balance:", ethers.formatEther(usdtBalance));
      } catch (error) {
        console.log("USDT Balance: Error -", error.message);
      }
    }
    
  } catch (error) {
    console.error("Error checking balances:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
