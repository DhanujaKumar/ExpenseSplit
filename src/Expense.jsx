import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Expense.css";

function Expense() {
  const navigate = useNavigate();
  const currUser = JSON.parse(localStorage.getItem("user"));

  const [groupName, setGroupName] = useState("");
  const [amount, setAmount] = useState("");

  const [showList, setShowList] = useState(false);
  const [search, setSearch] = useState("");

  const [users, setUsers] = useState([]);
  const [creditors, setCreditors] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/users")
      .then((res) => {
        const userList = res.data.filter(
          (user) => user.id !== currUser?.id
        );
        setUsers(userList);
      })
      .catch((err) => console.error(err));
  }, [currUser]);

  const handleToggle = () => {
    if (!showList) {
      setCreditors([
        {
          id: currUser?.id,
          name: currUser?.name,
          amount: ""
        }
      ]);
    } else {
      setCreditors([]);
    }

    setShowList(!showList);
  };

  const addUser = (user) => {
    if (!creditors.find((c) => c.id === user.id)) {
      setCreditors([
        ...creditors,
        { id: user.id, name: user.name, amount: "" }
      ]);
    }
  };

  const updateAmount = (index, value) => {
    const updated = [...creditors];
    updated[index].amount = value;
    setCreditors(updated);
  };

  const handleAddPeople = () => {
    if (!groupName.trim()) {
      alert("Enter group name.");
      return;
    }

    if (!amount || Number(amount) <= 0) {
      alert("Enter valid total amount.");
      return;
    }

    const total = Number(amount);

    if (!showList) {
      navigate("/addpeople", {
        state: {
          groupName,
          amount,
          creditors: [
            {
              id: currUser.id,
              name: currUser.name,
              amount: total
            }
          ]
        }
      });
      return;
    }

    let totalSum = 0;
    for (let i = 0; i < creditors.length; i++) {
      totalSum += Number(creditors[i].amount || 0);
    }

    if (Math.abs(totalSum - total) > 0.01) {
      alert("Total creditor contribution must equal total amount.");
      return;
    }

    navigate("/addpeople", {
      state: { groupName, amount, creditors }
    });
  };

  return (
    <div className="expense-container">
      <div className="expense-card">
        <h2>Create Expense</h2>

        <input
          type="text"
          placeholder="Group Name"
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
        />

        <div className="row">
          <input
            type="number"
            placeholder="Total Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <button className="add-btn" onClick={handleToggle}>+
          </button>
        </div>

        {showList && (
          <>
            <h3>People Who Paid</h3>

            {creditors.map((c, index) => (
              <div key={c.id} className="paid-row">
                <label>{c.name}</label>
                <input
                  type="number"
                  placeholder="Amount Paid"
                  value={c.amount}
                  onChange={(e) =>
                    updateAmount(index, e.target.value)
                  }
                />
              </div>
            ))}

            <h4>Add Additional Creditor</h4>

            <input
              type="text"
              placeholder="Search user..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <div className="members-list">
              {users
                .filter((user) =>
                  user.name
                    .toLowerCase()
                    .includes(search.toLowerCase())
                )
                .map((user) => (
                  <div
                    key={user.id}
                    className="member-item"
                    onClick={() => addUser(user)}
                  >
                    {user.name}
                  </div>
                ))}
            </div>
          </>
        )}

        <button className="split-btn" onClick={handleAddPeople}>
          Add People
        </button>
      </div>
    </div>
  );
}

export default Expense;
