const { ethers } = require("hardhat");

async function main() {
  const targetAccount = "0x5800646aD48b5B3c3289E1f4974b396ce1503410";
  
  console.log("Checking balance for:", targetAccount);
  
  const [signer] = await ethers.getSigners();
  const balance = await signer.provider.getBalance(targetAccount);
  
  console.log("Current balance:", ethers.formatEther(balance), "ETH");
  
  // Also check if the network is running
  const network = await signer.provider.getNetwork();
  console.log("Network:", network.name, "Chain ID:", network.chainId.toString());
  
  const blockNumber = await signer.provider.getBlockNumber();
  console.log("Current block number:", blockNumber);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
