export const holdPlot = async (plot, user) => {
  const expiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

  await pb.collection("plots").update(plot.id, {
    status: "hold",
    holdUser: user.id,
    holdUntil: expiry.toISOString(),
  });
};