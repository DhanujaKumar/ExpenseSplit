export function calculateSettlement(participants, total, splitType, customAmounts = {}) {
  const updatedParticipants = participants.map(p => ({ ...p }));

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
      throw new Error("Custom split must equal total amount");
    }

    updatedParticipants.forEach((p) => {
      p.net = parseFloat((p.paid - p.share).toFixed(2));
    });
  }

  const creditors = updatedParticipants
    .filter(p => p.net > 0)
    .map(p => ({ ...p }))
    .sort((a, b) => b.net - a.net);

  const debtors = updatedParticipants
    .filter(p => p.net < 0)
    .map(p => ({ ...p }))
    .sort((a, b) => a.net - b.net);

  const transactions = [];
  let i = 0, j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];

    const settleAmount = Math.min(
      Math.abs(debtor.net),
      creditor.net
    );

    transactions.push({
      from: debtor.name,
      to: creditor.name,
      amount: parseFloat(settleAmount.toFixed(2))
    });

    debtor.net += settleAmount;
    creditor.net -= settleAmount;

    if (Math.abs(debtor.net) < 0.01) i++;
    if (Math.abs(creditor.net) < 0.01) j++;
  }

  return {
    summary: updatedParticipants,
    transactions
  };
}
