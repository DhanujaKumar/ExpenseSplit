import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import "./AddPeople.css";

function AddPeople() {
  const location = useLocation();
  const navigate = useNavigate();
  const expenseData = location.state;

  const { groupName, amount, creditors } = expenseData;
  const currentUser = JSON.parse(localStorage.getItem("user"));

  const [users, setUsers] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [debtors, setDebtors] = useState([]);
  const [splitType, setSplitType] = useState("even");
  const [customAmounts, setCustomAmounts] = useState({});
  const [participants, setParticipants] = useState([]);
  const [summary, setSummary] = useState([]);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/users")
      .then((res) => {
        const creditorIds = creditors.map((c) => c.id);
        const filtered = res.data.filter((user) => !creditorIds.includes(user.id));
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

  const handleSplit = () => {
    const total = parseFloat(amount);

    if (!total || total <= 0) {
      alert("Enter valid total amount");
      return;
    }

    const totalPaid = participants.reduce(
      (sum, p) => sum + p.paid,
      0
    );

    if (Math.abs(totalPaid - total) > 0.01) {
      alert("Total paid must equal total amount.");
      return;
    }

    const updatedParticipants = [...participants];

    if (splitType === "even") {
      const n = updatedParticipants.length;
      const iniShare = parseFloat((total / n).toFixed(2));
      let distributed = 0;

      updatedParticipants.forEach((p, index) => {
        let share = iniShare;

        if (index === n - 1) {
          share = parseFloat((total - distributed).toFixed(2));
        }

        distributed += share;
        p.share = share;
        p.net = parseFloat((p.paid - share).toFixed(2));
      });
    }

    if (splitType === "custom") {
      let customTotal = 0;

      updatedParticipants.forEach((p) => {
        const share = parseFloat(customAmounts[p.id] || 0);
        p.share = share;
        customTotal += share;
      });

      if (Math.abs(customTotal - total) > 0.01) {
        alert("Custom split must equal total amount");
        return;
      }

      updatedParticipants.forEach((p) => {
        p.net = parseFloat((p.paid - p.share).toFixed(2));
      });
    }

    setSummary(updatedParticipants);

    const creditorsList = updatedParticipants
      .filter((p) => p.net > 0)
      .map((p) => ({ ...p }))
      .sort((a, b) => b.net - a.net);

    const debtorsList = updatedParticipants
      .filter((p) => p.net < 0)
      .map((p) => ({ ...p }))
      .sort((a, b) => a.net - b.net);

    const result = [];
    let i = 0,
      j = 0;

    while (i < debtorsList.length && j < creditorsList.length) {
      const debtor = debtorsList[i];
      const creditor = creditorsList[j];

      const settleAmount = Math.min(
        Math.abs(debtor.net),
        creditor.net
      );

      result.push({
        from: debtor.name,
        to: creditor.name,
        amount: settleAmount.toFixed(2),
      });

      debtor.net += settleAmount;
      creditor.net -= settleAmount;

      if (Math.abs(debtor.net) < 0.01) i++;
      if (Math.abs(creditor.net) < 0.01) j++;
    }

    setTransactions(result);
    axios.post("http://localhost:5000/api/expenses", {
  groupName,
  totalAmount: total,
  createdBy: currentUser.id,
  participants: updatedParticipants
})
.then(res => {
  console.log("Expense saved successfully");
})
.catch(err => {
  console.error("Error saving expense:", err);
});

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
                .filter(
                  (user) =>
                    user.name
                      .toLowerCase()
                      .includes(searchTerm.toLowerCase())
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
                  value= {customAmounts[p.id] || ""}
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
                <span><strong>{p.name}</strong></span>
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
