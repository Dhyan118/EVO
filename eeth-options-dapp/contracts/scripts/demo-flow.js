const { ethers } = require("hardhat");

async function main() {
  console.log("=== E.V.O Demo Flow ===\n");
  
  const [deployer, user] = await ethers.getSigners();
  
  // Contract addresses
  const EETH_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
  const USDT_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
  const VAULT_ADDRESS = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";
  
  // Get contract instances
  const eETH = await ethers.getContractAt("MockERC20", EETH_ADDRESS);
  const USDT = await ethers.getContractAt("MockERC20", USDT_ADDRESS);
  const vault = await ethers.getContractAt("EethOptionsVault", VAULT_ADDRESS);
  
  console.log("📋 Contract Addresses:");
  console.log("   eETH:", EETH_ADDRESS);
  console.log("   USDT:", USDT_ADDRESS);
  console.log("   Vault:", VAULT_ADDRESS);
  console.log("");
  
  // Step 1: Fund the vault with USDT for premium payments
  console.log("💰 Step 1: Funding vault with USDT for premium payments...");
  await USDT.mint(VAULT_ADDRESS, ethers.parseEther("100000"));
  const vaultUsdtBalance = await USDT.balanceOf(VAULT_ADDRESS);
  console.log("   Vault USDT Balance:", ethers.formatEther(vaultUsdtBalance), "USDT");
  console.log("");
  
  // Step 2: User stakes ETH for eETH (1:1 ratio)
  console.log("🔄 Step 2: User stakes ETH for eETH...");
  const userAddress = "0x5800646aD48b5B3c3289E1f4974b396ce1503410";
  await eETH.mint(userAddress, ethers.parseEther("10")); // Mint 10 eETH
  console.log("   Minted 10 eETH to user:", userAddress);
  
  // Step 3: User gets USDT at market rate
  console.log("💵 Step 3: User gets USDT at market rate...");
  const ethPrice = 3546; // $3546 per ETH
  const usdtAmount = ethers.parseEther((5 * ethPrice).toString()); // 5 ETH worth of USDT
  await USDT.mint(userAddress, usdtAmount);
  console.log("   Minted", ethers.formatEther(usdtAmount), "USDT to user");
  console.log("");
  
  // Step 4: Simulate covered call opening
  console.log("📞 Step 4: Simulating Covered Call...");
  const callCollateral = ethers.parseEther("2"); // 2 eETH
  const callStrike = 3800; // $3800 strike
  const callExpiry = Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60); // 30 days
  const callPremium = ethers.parseEther("180"); // $180 premium
  
  console.log("   Collateral:", ethers.formatEther(callCollateral), "eETH");
  console.log("   Strike Price: $" + callStrike);
  console.log("   Premium:", ethers.formatEther(callPremium), "USDT");
  console.log("   Expiry:", new Date(callExpiry * 1000).toDateString());
  console.log("");
  
  // Step 5: Simulate cash secured put opening
  console.log("📈 Step 5: Simulating Cash Secured Put...");
  const putStrike = 3200; // $3200 strike
  const putCollateral = ethers.parseEther("3200"); // $3200 USDT collateral
  const putExpiry = Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60); // 30 days
  const putPremium = ethers.parseEther("120"); // $120 premium
  
  console.log("   Collateral:", ethers.formatEther(putCollateral), "USDT");
  console.log("   Strike Price: $" + putStrike);
  console.log("   Premium:", ethers.formatEther(putPremium), "USDT");
  console.log("   Expiry:", new Date(putExpiry * 1000).toDateString());
  console.log("");
  
  // Step 6: Show user balances
  console.log("💼 User Portfolio:");
  const userEethBalance = await eETH.balanceOf(userAddress);
  const userUsdtBalance = await USDT.balanceOf(userAddress);
  console.log("   eETH Balance:", ethers.formatEther(userEethBalance));
  console.log("   USDT Balance:", ethers.formatEther(userUsdtBalance));
  console.log("");
  
  console.log("✅ Demo flow complete!");
  console.log("💡 User can now:");
  console.log("   - Use eETH as collateral for covered calls");
  console.log("   - Use USDT as collateral for cash-secured puts");
  console.log("   - Earn instant premium payments from the vault");
  console.log("");
  console.log("🌐 Frontend URL: http://localhost:3000");
  console.log("⚙️  Admin Panel: http://localhost:3000/admin");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
