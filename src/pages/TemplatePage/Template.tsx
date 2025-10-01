import { useState } from 'react'
import { Link } from 'react-router'
import Counter from '../../components/components.tsx'
//import style from './Template.module.css'
import '../../App.css'

//this is your css file where you can style your buttons and such
//you can still use css parts from App.css, but also overwrite them

function TemplatePage() {
  

  return (
    <>
      <Counter />
      <Link to = {"/"}> {/* here you link to the homepage, in App.tsx you can link new pages */}
        <button className= 'movePage left' onClick={() :void => {}}>
          Page {'<'}-- Go Home
        </button>
      </Link>
    </>
  )
}

export default TemplatePage