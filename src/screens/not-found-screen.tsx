import { Link } from "react-router";

export function NotFoundScreen() {
  return (
    <section className="card layer-0 message">
      <title>Not found · Roastery</title>
      <h1>There is no such page.</h1>
      <Link to="/coffees" className="scope-primary c8-filled btn">
        Go to the coffees
      </Link>
    </section>
  );
}
