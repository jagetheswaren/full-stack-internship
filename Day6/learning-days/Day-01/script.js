const availabilityButton = document.querySelector("#availability-button");
const availabilityMessage = document.querySelector("#availability");

availabilityButton.addEventListener("click", () => {
  availabilityMessage.textContent =
    availabilityMessage.textContent === "Available for learning and collaboration."
      ? ""
      : "Available for learning and collaboration.";
});
