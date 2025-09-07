document.getElementById('loginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  auth.signInWithEmailAndPassword(email, password)
    .then(cred => {
      const uid = cred.user.uid;
      return db.collection("users").doc(uid).get();
    })
    .then(doc => {
      if (!doc.exists) throw new Error("User role not found.");
      const role = doc.data().role;

      // Save role in sessionStorage (optional)
      sessionStorage.setItem("userRole", role);

      // Redirect to respective dashboard
      if (role === "admin") {
        window.location.href = "dashboards/admin.html";
      } else if (role === "teacher") {
        window.location.href = "dashboards/teacher.html";
      } else if (role === "student") {
        window.location.href = "dashboards/student.html";
      } else {
        throw new Error("Invalid role.");
      }
    })
    .catch(err => {
      document.getElementById("error-msg").textContent = err.message;
    });
  });