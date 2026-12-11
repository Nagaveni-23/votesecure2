
import { useEffect, useState } from "react";
import api from "../api.js";

function Results() {
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getResults = async () => {
      try {
        const response = await api.get("/results");
        setResults(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load results"
        );
      } finally {
        setLoading(false);
      }
    };

    getResults();
  }, []);

  if (loading) {
    return <h2 className="center">Loading results...</h2>;
  }

  return (
    <div className="container">
      <h1>Election Results</h1>

      {error && <p className="error">{error}</p>}

      {results.map((candidate) => (
        <div className="result-card" key={candidate.id}>
          <h2>{candidate.name}</h2>
          <h3>Total Votes: {candidate.votes}</h3>
        </div>
      ))}
    </div>
  );
}

export default Results;
