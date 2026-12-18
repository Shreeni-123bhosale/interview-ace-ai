import { Link } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

function CTA() {
  const { user } = useAuth();

  return (
    <section className="bg-blue-600 px-4 py-20 text-center text-white">
      <h2 className="text-3xl font-bold sm:text-4xl">
        Ready to Crack Your Next Interview?
      </h2>

      <Link
        to={user ? "/dashboard" : "/register"}
        className="mt-8 inline-block rounded-lg bg-white px-8 py-3 font-semibold text-blue-600 transition hover:bg-blue-50"
      >
        Start Learning
      </Link>
    </section>
  );
}

export default CTA;
