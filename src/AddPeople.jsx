import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { calculateSettlement } from "./utils/settlement";
import "./AddPeople.css";

function AddPeople() {
  const location = useLocation();
  const navigate = useNavigate();
  const expenseData = location.state;

  const currentUser = JSON.parse(localStorage.getItem("user"));

  const [users, setUsers] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [debtors, setDebtors] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [splitType, setSplitType] = useState("even");
  const [customAmounts, setCustomAmounts] = useState({});
  const [summary, setSummary] = useState([]);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    if (!expenseData) {
      navigate("/expense");
    }
  }, [expenseData, navigate]);

  if (!expenseData) return null;

  const { groupName, amount, creditors } = expenseData;

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/users")
      .then((res) => {
        const creditorIds = creditors.map((c) => c.id);
        const filtered = res.data.filter(
          (user) => !creditorIds.includes(user.id)
        );
        setUsers(filtered);
      })
      .catch((err) => console.error(err));
  }, [creditors]);

  const addDebtor = (user) => {
    if (!debtors.find((d) => d.id === user.id)) {
      setDebtors([...debtors, user]);
    }
  };

  const removeDebtor = (id) => {
    setDebtors(debtors.filter((d) => d.id !== id));
  };

  useEffect(() => {
    const creditorMap = {};

    creditors.forEach((c) => {
      creditorMap[c.id] = {
        id: c.id,
        name: c.name,
        paid: parseFloat(c.amount || 0),
      };
    });

    if (!creditorMap[currentUser.id]) {
      creditorMap[currentUser.id] = {
        id: currentUser.id,
        name: currentUser.name,
        paid: 0,
      };
    }

    const allParticipants = [
      ...Object.values(creditorMap),
      ...debtors
        .filter((d) => !creditorMap[d.id])
        .map((d) => ({
          id: d.id,
          name: d.name,
          paid: 0,
        })),
    ];

    setParticipants(allParticipants);
  }, [debtors, creditors, currentUser]);

  const handleSplit = async () => {
    const total = parseFloat(amount);

    if (!total || total <= 0) {
      alert("Enter valid total amount");
      return;
    }

    try {
      const result = calculateSettlement(
        participants,
        total,
        splitType,
        customAmounts
      );

      setSummary(result.summary);
      setTransactions(result.transactions);

      await axios.post("http://localhost:5000/api/expenses", {
        groupName,
        totalAmount: total,
        createdBy: currentUser.id,
        participants: result.summary,
      });

      console.log("Expense saved successfully");
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="addpeople-container">
      <div className="addpeople-card">

        <h2>{groupName}</h2>
        <h3 className="total-text">Total: ₹{amount}</h3>

        <div className="debtor-header">
          <span>Add Debtor</span>
          <button
            className="circle-btn"
            onClick={() => setShowSearch(!showSearch)}
          >
            +
          </button>
        </div>

        {showSearch && (
          <div className="search-section">
            <input
              type="text"
              placeholder="Search user..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field"
            />

            <div className="search-results">
              {users
                .filter((user) =>
                  user.name.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map((user) => (
                  <div
                    key={user.id}
                    className="search-item"
                    onClick={() => addDebtor(user)}
                  >
                    {user.name}
                  </div>
                ))}
            </div>
          </div>
        )}

        {debtors.length > 0 && (
          <div className="selected-users">
            {debtors.map((d) => (
              <div key={d.id} className="user-chip">
                {d.name}
                <span onClick={() => removeDebtor(d.id)}>✖</span>
              </div>
            ))}
          </div>
        )}

        <h3>Split Type</h3>
        <select
          value={splitType}
          onChange={(e) => setSplitType(e.target.value)}
          className="input-field"
        >
          <option value="even">Even Split</option>
          <option value="custom">Custom Split</option>
        </select>

        {splitType === "custom" && (
          <div className="custom-section">
            {participants.map((p) => (
              <div key={p.id} className="custom-row">
                <label>{p.name}</label>
                <input
                  type="number"
                  className="small-input"
                  value={customAmounts[p.id] || ""}
                  onChange={(e) =>
                    setCustomAmounts({
                      ...customAmounts,
                      [p.id]: e.target.value,
                    })
                  }
                />
              </div>
            ))}
          </div>
        )}

        <button onClick={handleSplit} className="primary-btn">
          Split
        </button>

        {summary.length > 0 && (
          <div className="summary-box">
            <h3>Split Details</h3>
            {summary.map((p) => (
              <div key={p.id} className="summary-item">
                <strong>{p.name}</strong>
                <span>Paid: ₹{p.paid.toFixed(2)}</span>
                <span>Share: ₹{p.share.toFixed(2)}</span>
                <span
                  className={
                    p.net > 0 ? "green" : p.net < 0 ? "red" : ""
                  }
                >
                  {p.net > 0
                    ? `Gets ₹${p.net.toFixed(2)}`
                    : p.net < 0
                    ? `Owes ₹${Math.abs(p.net).toFixed(2)}`
                    : "Settled"}
                </span>
              </div>
            ))}
          </div>
        )}

        {transactions.length > 0 && (
          <div className="transaction-box">
            <h3>Minimum Transactions</h3>
            {transactions.map((t, index) => (
              <div key={index} className="transaction-item">
                {t.from} ➝ {t.to} : ₹{t.amount}
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default AddPeople;
