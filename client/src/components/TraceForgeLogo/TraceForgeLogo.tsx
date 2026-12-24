import logo from "../../assets/traceforge-logo.svg";
import "./TraceForgeLogo.css";

export default function TraceForgeLogo() {
    return (
        <img
            src={logo}
            className="traceforge-logo"
            alt="TraceForge logo"
        />
    );
}