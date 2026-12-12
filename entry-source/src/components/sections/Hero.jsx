import { FiArrowRight } from "react-icons/fi";
import logo from "../../assets/astrocademix-night.svg";
import Starfield from "../GlobalStarfield";

export default function Hero() {
  return (
    <main className="entrance">
      <Starfield />
      <div className="identity">
        <h1><img src={logo} alt="AstroCademiX" width="440" height="335" /></h1>
        <a className="enter" href="/home/">
          Enter <FiArrowRight aria-hidden="true" />
        </a>
      </div>
    </main>
  );
}
