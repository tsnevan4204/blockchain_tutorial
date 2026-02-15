import { useState } from "react";
import { ethers } from "ethers";
import contractData from "./contract.json";
const SEPOLIA_CHAIN_ID = 11155111n;

declare global {
  interface Window {
    ethereum?: any;
  }
}

export default function App() {
  const [contract, setContract] = useState<ethers.Contract | null>(null);
  const [account, setAccount] = useState<string>("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function connect() {
    if (!window.ethereum) {
      alert("Install MetaMask");
      return;
    }

    const provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);

    const network = await provider.getNetwork();
    if (network.chainId !== SEPOLIA_CHAIN_ID) {
      alert("Switch MetaMask to Sepolia");
      return;
    }

    const signer = await provider.getSigner();
    const address = await signer.getAddress();
    const contractInstance = new ethers.Contract(
      contractData.address,
      contractData.abi,
      signer
    );


    setAccount(address);
    setContract(contractInstance);
  }

  async function sendMessage() {
    if (!contract || !message) return;

    try {
      setLoading(true);
      const tx = await contract.sendMessage(message);
      await tx.wait();
      setMessage("");
      await loadMessages();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function loadMessages() {
    if (!contract) return;

    try {
      setLoading(true);
      const count = await contract.getMessageCount();
      const msgs = [];

      for (let i = 0; i < Number(count); i++) {
        const m = await contract.messages(i);
        msgs.push(m);
      }

      setMessages(msgs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: 40, fontFamily: "system-ui" }}>
      <h2>Web3 Messenger (Sepolia)</h2>

      {!account ? (
        <button onClick={connect}>Connect Wallet</button>
      ) : (
        <p>Connected: {account}</p>
      )}

      <div style={{ marginTop: 20 }}>
        <input
          style={{ width: 300 }}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Enter message"
        />
        <button onClick={sendMessage} disabled={loading}>
          Send
        </button>
        <button onClick={loadMessages} disabled={loading}>
          Refresh
        </button>
      </div>

      {loading && <p>Loading...</p>}

      <div style={{ marginTop: 30 }}>
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              border: "1px solid #ddd",
              padding: 10,
              marginBottom: 10,
            }}
          >
            <strong>{m.sender}</strong>
            <p>{m.content}</p>
            <small>
              {new Date(Number(m.timestamp) * 1000).toLocaleString()}
            </small>
          </div>
        ))}
      </div>
    </div>
  );
}