import Landing from "./Landing";
import { getRecommendedTrails } from "../services/recommendationsService";

const Home = () => <Landing recommendations={<Recommendations />} />;

export default Home;