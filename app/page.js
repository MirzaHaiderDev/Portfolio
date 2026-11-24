import data from "../data/portfolio.json";
import Background from "../components/Background";
import Portfolio from "../components/Portfolio";

export default function Page() {
  return (
    <>
      <Background />
      <Portfolio data={data} />
    </>
  );
}
