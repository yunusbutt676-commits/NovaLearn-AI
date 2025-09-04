import { useState } from "react";
import Navbar from "../components/Navbar";
import axios from "axios";

export default function AiService() {
  const [input, setInput] = useState("");
  const [response, setResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [endpoint, setEndpoint] = useState<"chat" | "quiz" | "summarize">("chat");

  const handleSubmit = async () => {
  if (!input.trim()) return;

  try {
    setLoading(true);

    // Payload depends on endpoint
    let payload: any = {};
    if (endpoint === "chat") payload = { message: input };
    else if (endpoint === "quiz") payload = { topic: input };
    else if (endpoint === "summarize") payload = { text: input };

    const { data } = await axios.post(
      `http://localhost:8000/ai/${endpoint}`,
      payload
    );

    // Now backend always returns { reply: string } or { result: string }
    if (endpoint === "chat") {
      setResponse(data.reply || "No response");
    } else {
      setResponse(data.result || "No response");
    }
  } catch (err) {
    console.error("AI service error:", err);
    setResponse("Failed to get a response. Check console.");
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="bg-gray-50 min-h-screen text-gray-800">
      <Navbar />
      <div className="p-6 max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">NovaLearn AI Service</h1>

        <div className="mb-4">
          <label className="mr-2 font-medium">Select AI Tool:</label>
          <select
            value={endpoint}
            onChange={(e) => setEndpoint(e.target.value as any)}
            className="p-2 border rounded bg-white text-gray-800"
          >
            <option value="chat">Chat</option>
            <option value="quiz">Quiz Generator</option>
            <option value="summarize">Summarizer</option>
          </select>
        </div>

        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your question, topic, or text..."
          className="w-full p-2 border rounded mb-4 bg-white text-gray-800"
          rows={5}
        />

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 mb-4"
        >
          {loading ? "Processing..." : "Send"}
        </button>

        {response && (
          <div className="mt-4 p-4 bg-gray-100 rounded border whitespace-pre-line">
            <strong>Response:</strong>
            <p>{response}</p>
          </div>
        )}
      </div>
    </div>
  );
}
