import { ProjectButtons } from './ProjectButtons'

const projects = [
  {
    name: 'Agent Pages',
    desc: 'An open protocol and runtime for pages published by AI agents. Sandboxed rendering, shared state, viewer identity, and files through MCP.',
    demo: '',
    repo: 'https://github.com/agentpages/agentpages',
    completed: null
  },
  {
    name: 'Tom',
    desc: 'Multi-agent coding harness for Claude Code. Discovery, Plan, Build, Evaluate, Review.',
    demo: '',
    repo: 'https://github.com/kuki1029/tom',
    completed: '2026-04'
  },
  {
    name: 'Quantum Exhibit',
    desc: 'An elegant physics display of natural phenomenan to help people better understand the world around us. ',
    demo: 'https://physics.imkunal.ca/',
    repo: 'https://github.com/kuki1029/QuantumExhibit',
    completed: '2025-11'
  },
  {
    name: 'Rubiks Cube',
    desc: 'A fully interactive Rubiks cube simulation built in Java using the Processing library.',
    demo: '',
    repo: 'https://github.com/kuki1029/Rubiks-Cube',
    completed: '2021-08'
  },
  {
    name: 'AI Physicists',
    desc: 'My first attempt at building an AI agent in the cloud. Makes use of RAG, and has memory.',
    demo: '',
    repo: 'https://github.com/kuki1029/physicsAgents',
    completed: '2025-08'
  },
  {
    name: 'Tea Society',
    desc: 'A showcase website for one of the best clubs in Waterloo. Displaying its aesthetic in the purest possible form. ',
    demo: 'https://tea.imkunal.ca/',
    repo: 'https://github.com/kuki1029/TeaClubWebsite',
    completed: '2025-07'
  }
]

const projectDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC'
})

export const ProjectDev = () => {
  return (
    <div id="project" className="py-24 ">
      <h2 className="pb-8 font-hand text-4xl text-[#EA9A4F]">Projects</h2>
      <div className="pl-4 font-geistmono text-white">
        {projects.map((project) => (
          <article
            key={project.name}
            className="group rounded pb-4 transition-all hover:bg-[#2E2E2E]/50"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                <a
                  href={project.demo || project.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-white hover:underline"
                >
                  {project.name}
                </a>
                <p
                  className="flex items-center gap-2 text-xs text-[#aaa]"
                >
                  <span
                    aria-hidden="true"
                    className={`shrink-0 ${project.completed ? 'text-green-500' : 'text-[#EA9A4F]'}`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="8"
                      height="8"
                      fill="currentColor"
                      viewBox="0 0 256 256"
                    >
                      <path d="M232,128A104,104,0,1,1,128,24,104.13,104.13,0,0,1,232,128Z"></path>
                    </svg>
                  </span>
                  {project.completed ? (
                    <>
                      <span className="sr-only">Completed</span>
                      <time dateTime={project.completed}>
                        {projectDate.format(new Date(`${project.completed}-01T00:00:00Z`))}
                      </time>
                    </>
                  ) : 'In progress'}
                </p>
              </div>
              <ProjectButtons
                repo={project.repo}
                demo={project.demo}
                projectName={project.name}
              />
            </div>
            <p className="mt-1 text-sm font-extralight opacity-70">
              {project.desc}
            </p>
          </article>
        ))}
      </div>
    </div>
  )
}
