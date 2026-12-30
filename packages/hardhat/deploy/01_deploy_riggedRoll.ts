import { artifacts, deployScript } from "../rocketh/deploy.js";

// Local testing only: paste your burner wallet address here to be able to call withdraw() from the UI.
// On live networks (e.g. sepolia) the deployer stays the owner.
const LOCAL_FRONTEND_ADDRESS = "0x4Dd04FD6e31236e08851053406B1f4C42a22C1ee";

export default deployScript(
  async env => {
    const { deployer } = env.namedAccounts;
    const diceGame = env.get("DiceGame");

    const riggedRoll = await env.deploy("RiggedRoll", {
      account: deployer,
      artifact: artifacts.RiggedRoll,
      args: [diceGame.address],
    });

    const newOwner: string = LOCAL_FRONTEND_ADDRESS.trim();
    const chainId = Number(await env.network.provider.request({ method: "eth_chainId" }));
    if (chainId === 31337 && newOwner !== "") {
      await env.execute(riggedRoll, {
        functionName: "transferOwnership",
        args: [newOwner as `0x${string}`],
        account: deployer,
      });
      console.log("RiggedRoll owner:", newOwner);
    }
  },
  { tags: ["RiggedRoll"] },
);
