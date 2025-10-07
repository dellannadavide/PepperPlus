import { Link } from 'react-router'
import pepperLogo from '../../assets/pepper_transp2_small.svg'
import styles from './Home.module.css'

function Home() {
  return (
    <>
      <div className="logoPepperScaling">
        <a href="https://git.science.uu.nl/ics/sp/2025/n25b" target="_blank">
          <img src={pepperLogo} className="logopepper" alt="Pepper logo" />
        </a>
      </div>
      <div className={styles.links}>
        <Link to={"/ServerComms"}>Robot interaction →</Link>
        <Link to={"/visprog"}>Node editor →</Link>
        <Link to={"/logging"}>Logs →</Link>
        <Link to={"/ConnectedRobots"}>Connected Robots →</Link>
      </div>
    </>
  )
}

export default Home