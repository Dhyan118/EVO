const { ethers } = require("hardhat");

async function main() {
  // Get the first account (which has lots of ETH)
  const [funder] = await ethers.getSigners();
  
  // Your account address
  const targetAccount = "0x5800646aD48b5B3c3289E1f4974b396ce1503410";
  
  console.log("Funding account:", targetAccount);
  console.log("From funder:", funder.address);
  console.log("Funder balance before:", ethers.formatEther(await funder.provider.getBalance(funder.address)), "ETH");
  
  // Send 400 ETH to your account
  const tx = await funder.sendTransaction({
    to: targetAccount,
    value: ethers.parseEther("400") // 400 ETH
  });
  
  await tx.wait();
  
  console.log("✅ Sent 400 ETH to", targetAccount);
  console.log("Transaction hash:", tx.hash);
  
  // Check the balance
  const balance = await funder.provider.getBalance(targetAccount);
  console.log("New balance:", ethers.formatEther(balance), "ETH");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
