import API_BASE_URL from "../config/api";
import React, { useState } from "react";
import bgimg from "../assets/imges/bgimg.PNG";
import { useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import axios from "axios";

const Agentlogin = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  // =========================
  // FORM DATA
  // =========================
  const [infodata, setInfodata] = useState({
    agentname: "",
    email: "",
    Password: "",
    AgentconfirmPassword: "",
  });

  // =========================
  // ERRORS
  // =========================
  const [errors, setErrors] = useState({
    agentname: "",
    email: "",
    Password: "",
    AgentconfirmPassword: "",
  });

  // =========================
  // INPUT HANDLER
  // =========================
  const userinfo = (e) => {
    const { name, value } = e.target;

    setInfodata((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Remove error while typing
    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // =========================
  // FORM SUBMIT
  // =========================
  const clicked = async (e) => {
    e.preventDefault();

    const newErrors = {
      agentname: "",
      email: "",
      Password: "",
      AgentconfirmPassword: "",
    };

    // =========================
    // GMAIL VALIDATION
    // =========================
    const gmailRegex =
      /^[a-zA-Z0-9._%+-]+@gmail\.com$/;

    // =========================
    // PASSWORD VALIDATION
    // 8 characters
    // 1 uppercase
    // 1 lowercase
    // 1 number
    // 1 special character
    // =========================
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

    // =========================
    // AGENT NAME
    // =========================
    if (infodata.agentname.trim() === "") {
      newErrors.agentname = "Agent name is required";
    }

    // =========================
    // EMAIL
    // =========================
    if (infodata.email.trim() === "") {
      newErrors.email = "Email is required";
    } else if (!gmailRegex.test(infodata.email.trim())) {
      newErrors.email = "Only Gmail IDs are allowed";
    }

    // =========================
    // PASSWORD
    // =========================
    if (infodata.Password === "") {
      newErrors.Password = "Password is required";
    } else if (!passwordRegex.test(infodata.Password)) {
      newErrors.Password =
        "Password must contain uppercase, lowercase, number, special character and minimum 8 characters";
    }

    // =========================
    // CONFIRM PASSWORD
    // =========================
    if (infodata.AgentconfirmPassword === "") {
      newErrors.AgentconfirmPassword =
        "Please confirm your password";
    } else if (
      infodata.Password !==
      infodata.AgentconfirmPassword
    ) {
      newErrors.AgentconfirmPassword =
        "Passwords do not match";
    }

    // =========================
    // SHOW VALIDATION ERRORS
    // =========================
    if (
      Object.values(newErrors).some(
        (error) => error !== ""
      )
    ) {
      setErrors(newErrors);
      return;
    }

    setErrors({
      agentname: "",
      email: "",
      Password: "",
      AgentconfirmPassword: "",
    });

    // =========================
    // API CALL
    // =========================
    try {
      setLoading(true);

      const response = await axios.post(
        `${API_BASE_URL}/api/agentsignup`,
        {
          agentname: infodata.agentname.trim(),
          email: infodata.email.trim(),
          password: infodata.Password,
          confirmPassword:
            infodata.AgentconfirmPassword,
        }
      );

      console.log(
        "Register Response:",
        response.data
      );

      // =========================
      // SUCCESS
      // =========================
      if (response.data.success) {
        alert("Agent Registered Successfully");

        // Reset form
        setInfodata({
          agentname: "",
          email: "",
          Password: "",
          AgentconfirmPassword: "",
        });

        // Go to login page
        navigate("/Loginform", {
          replace: true,
        });
      } else {
        alert(
          response.data.message ||
            "Registration failed"
        );
      }
    } catch (error) {
      console.error(
        "Registration Error:",
        error
      );

      // Axios error
      if (axios.isAxiosError(error)) {
        console.log(
          "Status:",
          error.response?.status
        );

        console.log(
          "Server Response:",
          error.response?.data
        );

        alert(
          error.response?.data?.message ||
            "Registration Failed"
        );
      } else {
        alert("Registration Failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="
        min-h-screen
        w-full
        lg:w-[97%]
        sm:w-[99%]
        lg:ml-[33px]
        rounded-xl
        flex
        items-center
        justify-center
        bg-cover
        bg-center
        p-4
      "
      style={{
        backgroundImage: `url(${bgimg})`,
      }}
    >
      <form
        onSubmit={clicked}
        className="
          w-full
          max-w-sm
          sm:max-w-md
          bg-white/80
          backdrop-blur-md
          p-5
          sm:p-6
          rounded-2xl
          shadow-lg
          flex
          flex-col
          gap-4
        "
      >
        {/* =========================
            TITLE
        ========================== */}

        <h2 className="text-2xl font-bold text-center text-[#572C10]">
          ADD Agent
        </h2>

        {/* =========================
            AGENT NAME
        ========================== */}

        <div className="flex flex-col">
          <label className="mb-1 font-semibold text-sm">
            Agent Name:
          </label>

          <input
            type="text"
            name="agentname"
            value={infodata.agentname}
            onChange={userinfo}
            placeholder="Enter Agent Name"
            className="
              border
              border-gray-300
              p-3
              rounded-lg
              outline-none
              text-sm
              focus:border-[#572C10]
              focus:ring-1
              focus:ring-[#572C10]/30
            "
          />

          {errors.agentname && (
            <p className="text-red-500 text-xs mt-1">
              {errors.agentname}
            </p>
          )}
        </div>

        {/* =========================
            EMAIL
        ========================== */}

        <div className="flex flex-col">
          <label className="mb-1 font-semibold text-sm">
            Email:
          </label>

          <input
            type="email"
            name="email"
            value={infodata.email}
            onChange={userinfo}
            placeholder="Enter Gmail"
            className="
              border
              border-gray-300
              p-3
              rounded-lg
              outline-none
              text-sm
              focus:border-[#572C10]
              focus:ring-1
              focus:ring-[#572C10]/30
            "
          />

          {errors.email && (
            <p className="text-red-500 text-xs mt-1">
              {errors.email}
            </p>
          )}
        </div>

        {/* =========================
            PASSWORD
        ========================== */}

        <div className="flex flex-col">
          <label className="mb-1 font-semibold text-sm">
            Password
          </label>

          <div className="relative">
            <input
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              name="Password"
              value={infodata.Password}
              onChange={userinfo}
              placeholder="Enter Password"
              className="
                border
                border-gray-300
                p-3
                rounded-lg
                w-full
                pr-10
                outline-none
                text-sm
                focus:border-[#572C10]
                focus:ring-1
                focus:ring-[#572C10]/30
              "
            />

            <button
              type="button"
              onClick={() =>
                setShowPassword(
                  (prev) => !prev
                )
              }
              className="
                absolute
                right-3
                top-1/2
                -translate-y-1/2
                text-gray-500
                hover:text-[#572C10]
              "
            >
              {showPassword ? (
                <FiEyeOff size={18} />
              ) : (
                <FiEye size={18} />
              )}
            </button>
          </div>

          {errors.Password && (
            <p className="text-red-500 text-xs mt-1">
              {errors.Password}
            </p>
          )}
        </div>

        {/* =========================
            CONFIRM PASSWORD
        ========================== */}

        <div className="flex flex-col">
          <label className="mb-1 font-semibold text-sm">
            Confirm Password
          </label>

          <div className="relative">
            <input
              type={
                showConfirmPassword
                  ? "text"
                  : "password"
              }
              name="AgentconfirmPassword"
              value={
                infodata.AgentconfirmPassword
              }
              onChange={userinfo}
              placeholder="Confirm Password"
              className="
                border
                border-gray-300
                p-3
                rounded-lg
                w-full
                pr-10
                outline-none
                text-sm
                focus:border-[#572C10]
                focus:ring-1
                focus:ring-[#572C10]/30
              "
            />

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword(
                  (prev) => !prev
                )
              }
              className="
                absolute
                right-3
                top-1/2
                -translate-y-1/2
                text-gray-500
                hover:text-[#572C10]
              "
            >
              {showConfirmPassword ? (
                <FiEyeOff size={18} />
              ) : (
                <FiEye size={18} />
              )}
            </button>
          </div>

          {errors.AgentconfirmPassword && (
            <p className="text-red-500 text-xs mt-1">
              {errors.AgentconfirmPassword}
            </p>
          )}
        </div>

        {/* =========================
            SUBMIT BUTTON
        ========================== */}

        <button
          type="submit"
          disabled={loading}
          className="
            w-full
            bg-[#572C10]
            text-white
            font-semibold
            rounded-xl
            py-3
            text-lg
            transition-all
            duration-300
            disabled:opacity-70
            disabled:cursor-not-allowed
            flex
            items-center
            justify-center
            gap-3
            hover:bg-[#3f1f0b]
          "
        >
          {loading && (
            <span
              className="
                w-5
                h-5
                border-2
                border-white
                border-t-transparent
                rounded-full
                animate-spin
              "
            />
          )}

          <span>
            {loading
              ? "Creating Agent..."
              : "Submit"}
          </span>
        </button>
      </form>
    </div>
  );
};

export default Agentlogin;