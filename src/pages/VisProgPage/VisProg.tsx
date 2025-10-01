import { Link } from 'react-router'
import VisProgUI from "../../visualProgrammingUI/VisProgUI.tsx";


//this is your css file where you can style your buttons and such
//you can still use css parts from App.css, but also overwrite them

function VisProgPage() {
  

  return (
    <>
      <VisProgUI />
      <Link to = {"/"}> {/* here you link to the homepage, in App.tsx you can link new pages */}
        <button className= 'movePage left' onClick={() :void => {}}>
          Page {'<'}-- Go Home
        </button>
      </Link>
    </>
  )
}

export default VisProgPage