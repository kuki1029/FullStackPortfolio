import { BackgroundShader } from './backgroundShader'
import { Header } from './header/Header'
import { MainScreen } from './homepageFreelance/MainScreen'
import { AnimatedPopUp } from './homepageFreelance/AnimatedPopUp'

function FreelancePage() {
  return (
    <>
      <BackgroundShader />
      <div className="bg-white">
        <Header />
        <main id="main" tabIndex={-1}>
          <MainScreen />
          <AnimatedPopUp />
        </main>
      </div>
    </>
  )
}

export default FreelancePage
