
const togglePassword = document.getElementById("togglePassword");
const passwordInput = document.getElementById("passwordLogin");

togglePassword.addEventListener("click", function () {
    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        this.classList.remove("fa-eye");
        this.classList.add("fa-eye-slash");
    } else {
        passwordInput.type = "password";
        this.classList.remove("fa-eye-slash");
        this.classList.add("fa-eye");
    }
});
// for password in sign in
const toggleConFirmPassword = document.getElementById("togglePassword2");
const ConfirmPasswordInput = document.getElementById("passwordSignUp");

toggleConFirmPassword.addEventListener("click", function () {
    if (ConfirmPasswordInput.type === "password") {
        ConfirmPasswordInput.type = "text";
        this.classList.remove("fa-eye");
        this.classList.add("fa-eye-slash");
    } else {
        ConfirmPasswordInput.type = "password";
        this.classList.remove("fa-eye-slash");
        this.classList.add("fa-eye");
    }
});
// for confirm password 
const toggleRegiPassword = document.getElementById("togglePassword3");
const RegiPasswordInput = document.getElementById("ConfirmpasswordLogin");

toggleRegiPassword.addEventListener("click", function () {
    if (RegiPasswordInput.type === "password") {
        RegiPasswordInput.type = "text";
        this.classList.remove("fa-eye");
        this.classList.add("fa-eye-slash");
    } else {
       RegiPasswordInput.type = "password";
        this.classList.remove("fa-eye-slash");
        this.classList.add("fa-eye");
    }
});


const GotoRegi = document.getElementById("rigester");
const GotoLogin = document.getElementById("login");

GotoRegi.addEventListener("click", OpenRegi);
GotoLogin.addEventListener("click", OpenLogin);

function OpenLogin() {
    const SignInForm = document.getElementById("signin");
    const SignUpForm = document.getElementById("Signup");
  
    SignInForm.style.display = "block";
    SignUpForm.style.display = "none";

    const passwordLogin = document.getElementById("passwordLogin").value;
    const emailLogin = document.getElementById("emailLogin").value;

}
function CloseLogin() {
    const SignInForm = document.getElementById("signin");
    SignInForm.style.display = "none";
}

function OpenRegi() {
    const SignInForm = document.getElementById("signin");   
    const SignUpForm = document.getElementById("Signup");
    SignInForm.style.display = "none";
    SignUpForm.style.display = "block";

}

function CloseRegi() {
    const SignUpForm = document.getElementById("Signup");
    SignUpForm.style.display = "none";
}

function BtnRegi() {
    const ValidateForEmail = document.getElementById("valForEmail");
    const ValidateForPassword1 = document.getElementById("valForPassword2");
    const ValidateForConfirm1 = document.getElementById("valForConfirmPassword2");

    const passwordInput = document.getElementById("passwordSignUp");
    const emailInput = document.getElementById("emailSignUp");
    const confirmInput = document.getElementById("ConfirmpasswordLogin");

    const passwordSignUp = passwordInput.value.trim();
    const emailSignUp = emailInput.value.trim();
    const confirmPassword = confirmInput.value.trim();
    

    ValidateForEmail.textContent = "";
    ValidateForPassword1.textContent = "";
    ValidateForConfirm1.textContent = "";
    passwordInput.style.border = "";
    confirmInput.style.border = "";
    emailInput.style.border = "";

    if (emailSignUp === "" || passwordSignUp === "" || confirmPassword === "") {
        alert("Please fill in all fields");
        return;
    }

    if (passwordSignUp.length < 6) {
        ValidateForPassword1.textContent = "Password must be at least 6 characters";
        ValidateForPassword1.style.color = "red";
        passwordInput.style.border = "2px solid red";
        return;
    }

    if (confirmPassword !== passwordSignUp) {
        ValidateForConfirm1.textContent = "Password does not match";
        ValidateForConfirm1.style.color = "red";
        confirmInput.style.border = "2px solid red";
        return;
    }

    let users = JSON.parse(localStorage.getItem("users")) || [];

    if (users.some(u => u.email === emailSignUp)) {
       ValidateForEmail.textContent = "Email is already registered";
       ValidateForEmail.style.color = "red";
       emailInput.style.border = "2px solid red";
      
        return;
    }
    users.push({ email: emailSignUp, password: passwordSignUp });
    localStorage.setItem("users", JSON.stringify(users));

    alert("Registration successful! Please login.");
    OpenLogin(); 
}
// login
function LoginBtn() {
    const ValidateForPassword = document.getElementById("valForPassword");
    const ValidateForEmailLogin = document.getElementById("valForEmailLogin"); 
    const passwordInput = document.getElementById("passwordLogin");
    const emailInput = document.getElementById("emailLogin");
    const valforemail2 = document.getElementById("valForEmail2");

    ValidateForPassword.textContent = "";
    if(ValidateForEmailLogin) ValidateForEmailLogin.textContent = "";
    passwordInput.style.border = "";
    emailInput.style.border = "";

    if (emailInput.value.trim() === "" || passwordInput.value.trim() === "") {
        alert("Please fill in all fields");
        return;
    }

    let users = JSON.parse(localStorage.getItem("users")) || [];

    const user = users.find(u => u.email === emailInput.value.trim() && u.password === passwordInput.value.trim());
    
    if (user) {
        alert("Login Successful!");
        const dashboardPath = `${window.location.origin}${window.location.pathname
            .replace(/[^/]*$/, "")
            .replace(/\/$/, "/")}html/dashboard.html`;
        window.location.href = dashboardPath;
    } else {
        if(passwordInput.value.trim() != user?.password ){
            ValidateForPassword.textContent = "Incorrect password ";
            ValidateForPassword.style.color = "red";
            passwordInput.style.border = "2px solid red";
        }
        else{
            ValidateForPassword.textContent = "";
            ValidateForPassword.style.color = "";
            passwordInput.style.border = "";
        }
        if(emailInput.value.trim() === user?.email && passwordInput.value.trim() != user?.password){
            valforemail2.textContent = "";
            valforemail2.style.color = "";
            emailInput.style.border = "";
            passwordInput.style.border = "2px solid red";
            ValidateForPassword.textContent = "Incorrect password ";
            ValidateForPassword.style.color = "red";
        }
        if(!users.some(u => u.email === emailInput.value.trim())){
            valforemail2.textContent = "Email not registered please sign up";
            valforemail2.style.color = "red";
            emailInput.style.border = "2px solid red";
        }
        else{
            valforemail2.textContent = "";
            valforemail2.style.color = "";
            emailInput.style.border = "";
        }
    }
}
function reset1() {
    const messages = document.querySelectorAll(
        "#valForEmail, #valForPassword2, #valForConfirmPassword2, #valForPassword, #valForEmail2"
    );

    messages.forEach(msg => {
        msg.textContent = "";
        msg.style.color = "";
    });
    const inputs = document.querySelectorAll(
        "#emailLogin, #passwordLogin, #emailSignUp, #passwordSignUp, #ConfirmpasswordLogin"
    );

    inputs.forEach(input => {
        input.style.border = "";
    });
}
