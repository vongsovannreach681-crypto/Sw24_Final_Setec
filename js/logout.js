let logout = document.getElementById("logout");
if (logout) {
  logout.addEventListener("click", (event) => {
    event.preventDefault();

    const confirmUser = confirm("Do you want to log out ?");
    if (confirmUser) {
      const target = window.location.pathname.includes("/html/")
        ? "../index.html"
        : "#";

      window.location.href = target;
    }
  });
}
