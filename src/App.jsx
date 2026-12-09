import { useState, useEffect } from "react";

import {
  getTransactions,
  addTransaction,
  deleteTransaction,
  updateTransaction,
} from "./services/api";

import TransactionForm from "./components/TransactionForm";

import "./App.css";

function App() {
  // Transaction states
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterDate, setFilterDate] = useState("");

  // Form states
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [description, setDescription] = useState("");

  const [editingId, setEditingId] = useState(null);

  // Fetch transactions
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getTransactions();
        setTransactions(data);
        setError("");
      } catch (err) {
        setError("Unable to load transactions. Please check JSON Server.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Reset form
  const resetForm = () => {
    setTitle("");
    setAmount("");
    setType("expense");
    setCategory("Food");
    setDate(new Date().toISOString().slice(0, 10));
    setDescription("");
    setEditingId(null);
  };

  // Add or update transaction
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || Number(amount) <= 0 || !date) {
      setError("Please enter valid transaction details.");
      return;
    }

    const newTransaction = {
      title: title.trim(),
      amount: Number(amount),
      type,
      category,
      date,
      description: description.trim(),
    };

    try {
      if (editingId !== null) {
        const updatedTransaction = await updateTransaction(
          editingId,
          newTransaction
        );

        setTransactions((prev) =>
          prev.map((transaction) =>
            transaction.id === editingId
              ? updatedTransaction
              : transaction
          )
        );
      } else {
        const addedTransaction = await addTransaction(newTransaction);

        setTransactions((prev) => [addedTransaction, ...prev]);
      }

      setError("");
      resetForm();
    } catch (err) {
      setError("Unable to save transaction.");
    }
  };

  // Delete transaction
  const handleDelete = async (id) => {
    try {
      await deleteTransaction(id);

      setTransactions((prev) =>
        prev.filter((transaction) => transaction.id !== id)
      );

      if (editingId === id) {
        resetForm();
      }

      setError("");
    } catch (err) {
      setError("Unable to delete transaction.");
    }
  };

  // Edit transaction
  const handleEdit = (transaction) => {
    setTitle(transaction.title);
    setAmount(String(transaction.amount));
    setType(transaction.type);
    setCategory(transaction.category);
    setDate(transaction.date);
    setDescription(transaction.description || "");
    setEditingId(transaction.id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Search and filters
  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch = transaction.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesType =
      filterType === "all" || transaction.type === filterType;

    const matchesCategory =
      filterCategory === "all" ||
      transaction.category === filterCategory;

    const matchesDate =
      filterDate === "" || transaction.date === filterDate;

    return (
      matchesSearch &&
      matchesType &&
      matchesCategory &&
      matchesDate
    );
  });

  // Dashboard calculations
  const totalIncome = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce(
      (total, transaction) => total + Number(transaction.amount),
      0
    );

  const totalExpenses = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce(
      (total, transaction) => total + Number(transaction.amount),
      0
    );

  const balance = totalIncome - totalExpenses;

  // Clear all filters
  const clearFilters = () => {
    setSearchTerm("");
    setFilterType("all");
    setFilterCategory("all");
    setFilterDate("");
  };

  return (
    <div className="app">
      <header>
        <h1>Expense Tracker</h1>
        <p>Manage your income and expenses easily</p>
      </header>

      {/* Dashboard */}
      <section className="dashboard">
        <div className="summary-card income">
          <h3>Total Income</h3>
          <h2>₹{totalIncome.toFixed(2)}</h2>
        </div>

        <div className="summary-card expense">
          <h3>Total Expenses</h3>
          <h2>₹{totalExpenses.toFixed(2)}</h2>
        </div>

        <div className="summary-card balance">
          <h3>Balance</h3>
          <h2>₹{balance.toFixed(2)}</h2>
        </div>
      </section>

      {/* Transaction Form */}
      <TransactionForm
        title={title}
        setTitle={setTitle}
        amount={amount}
        setAmount={setAmount}
        type={type}
        setType={setType}
        category={category}
        setCategory={setCategory}
        date={date}
        setDate={setDate}
        description={description}
        setDescription={setDescription}
        editingId={editingId}
        handleSubmit={handleSubmit}
      />

      {/* Transactions */}
      <section className="transactions-section">
        <h2>Transactions</h2>

        {/* Filters */}
        <div className="filters">
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="all">All Categories</option>
            <option value="Food">Food</option>
            <option value="Shopping">Shopping</option>
            <option value="Travel">Travel</option>
            <option value="Bills">Bills</option>
            <option value="Salary">Salary</option>
            <option value="Entertainment">Entertainment</option>
            <option value="Other">Other</option>
          </select>

          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
          />

          <button
            type="button"
            className="clear-btn"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        </div>

        {/* Loading and error messages */}
        {loading && <p>Loading transactions...</p>}

        {error && <p className="error">{error}</p>}

        {/* Empty message */}
        {!loading &&
          !error &&
          filteredTransactions.length === 0 && (
            <p className="empty-message">
              No transactions found.
            </p>
          )}

        {/* Transaction List */}
        {!loading && !error && filteredTransactions.length > 0 && (
          <div className="transaction-list">
            {filteredTransactions.map((transaction) => (
              <div
                className="transaction-card"
                key={transaction.id}
              >
                <div className="transaction-info">
                  <h3>{transaction.title}</h3>

                  <p>
                    Category: {transaction.category}
                  </p>

                  <p>
                    Date: {transaction.date}
                  </p>

                  <p>
                    {transaction.description}
                  </p>

                  <span className={transaction.type}>
                    {transaction.type}
                  </span>
                </div>

                <div className="transaction-actions">
                  <h3 className={transaction.type}>
                    {transaction.type === "income" ? "+" : "-"}
                    ₹{Number(transaction.amount).toFixed(2)}
                  </h3>

                  <button
                    type="button"
                    className="edit-btn"
                    onClick={() => handleEdit(transaction)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="delete-btn"
                    onClick={() => handleDelete(transaction.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default App;