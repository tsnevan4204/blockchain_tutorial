const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

async function main() {
  console.log("Starting deployment...");
  console.log("Network:", hre.network.name);

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH");

  console.log("Getting contract factory...");
  const Messenger = await hre.ethers.getContractFactory("SimpleMessenger");

  console.log("Deploying contract...");
  const messenger = await Messenger.deploy();

  console.log("Waiting for deployment confirmation...");
  await messenger.waitForDeployment();

  const address = await messenger.getAddress();
  console.log("Contract successfully deployed to:", address);

  console.log("Reading artifact (ABI)...");
  const artifact = await hre.artifacts.readArtifact("SimpleMessenger");

  const contractData = {
    network: hre.network.name,
    address: address,
    abi: artifact.abi,
  };

  const frontendPath = path.join(__dirname, "../../frontend/src/contract.json");

  console.log("Writing contract data to frontend...");
  console.log("Target path:", frontendPath);

  fs.writeFileSync(frontendPath, JSON.stringify(contractData, null, 2));

  console.log("Frontend contract.json updated successfully.");
  console.log("Deployment complete.");
}

main().catch((error) => {
  console.error("Deployment failed:");
  console.error(error);
  process.exitCode = 1;
});