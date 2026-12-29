import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { areas, bio, news, pageText, publications, type NewsItem, type NewsTag, type ResearchTheme } from './content'

const links = {
  email: pageText.email_link,
  linkedin: pageText.linkedin_link,
  cv: pageText.living_cv_link,
  pdf: pageText.pdf_cv_link,
}

const recentNewsCount = 4
const pages = ['Home', 'Research', 'Publications', 'CV'] as const
const wrap = 'mx-auto w-full max-w-[1200px] px-6 sm:px-10 lg:px-12'
const inlineLink = 'font-semibold text-berry underline decoration-rose-line underline-offset-4 hover:decoration-berry'
const neonName = [
  ['N', 'motion-safe:animate-neon-letter [--neon-delay:-.4s]'],
  ['i', 'motion-safe:animate-neon-dying'], // the tube that's about to burn out
  ['n', 'motion-safe:animate-neon-letter [--neon-delay:-2s] [--neon-duration:13s]'],
  ['a', 'motion-safe:animate-neon-letter [--neon-delay:-7.5s] [--neon-duration:12s]'],
] as const

/** Links to other sites open in a new tab; email and in-site links don't. */
const linkTo = (href: string) => (/^https?:/.test(href) ? { href, target: '_blank', rel: 'noopener' } : { href })

function MailIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round">
      <rect x="2" y="3.5" width="12" height="9" rx="1.25" />
      <path d="m2.5 4.5 5.5 4 5.5-4" />
    </svg>
  )
}

function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return <a className={inlineLink} {...linkTo(href)}>{children}</a>
}

/** Renders the light formatting used in content files: [text](url), **bold**, *italic*. */
function RichText({ text }: { text: string }) {
  return text.split(/(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/).map((part, index) => {
    if (index % 2 === 0) return part
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
    if (link) return <TextLink key={index} href={link[2]}>{link[1]}</TextLink>
    if (part.startsWith('**')) return <strong key={index} className="font-bold">{part.slice(2, -2)}</strong>
    return <em key={index}>{part.slice(1, -1)}</em>
  })
}

const paragraphs = (text: string) => text.trim().split(/\n\s*\n/)

const eyeMotifs = {
  classic: {
    lid: 'M26 62Q57 31 90 31t64 31q-32 30-64 30T26 62Z',
    detail: '',
    ornament: 'M90 21v-9m-24 13-4-8m-17 17-6-7m75-2 4-8m17 17 6-7',
    pupil: 90, iris: 22,
  },
  frontLashes: {
    lid: 'M20 62C42 41 62 32 90 32s48 9 70 30c-22 21-42 30-70 30S42 83 20 62Z',
    detail: 'M39 53c18-13 34-17 51-17s33 4 51 17',
    ornament: 'M32 52Q20 48 15 36m34 6Q39 34 36 23m33 12Q63 24 62 14m28 18V11m21 24q6-11 7-21m13 28q10-8 13-19m4 29q12-4 17-16',
    pupil: 90, iris: 23,
  },
  lashes: {
    lid: 'M23 62C46 31 75 30 90 31c29 0 50 17 67 31-18 11-38 32-70 31-29 0-48-12-64-31Z',
    detail: 'M30 55c-10-4-16-10-19-17m33 6c-8-5-12-11-14-19m29 12c-5-6-7-12-7-19m23 15c-3-5-4-11-2-16',
    ornament: 'M145 23v18m-9-9h18m8 43v12m-6-6h12m-111 17 3 5m18-6 1 6m18-6-1 6',
    pupil: 85, iris: 23,
  },
  moon: {
    lid: 'M28 66C49 38 71 31 96 34c21 2 42 12 56 29-16 17-37 26-64 26-23 0-41-9-60-23Z',
    detail: 'M104 50c-2 11-10 17-19 18 3 6 9 9 15 8 12-1 17-15 4-26Z',
    ornament: 'M27 25v18m-9-9h18m117 42v17m-8.5-8.5h17M64 19v8m-4-4h8m48 69v12m-6-6h12',
    pupil: 96, iris: 22,
  },
  orbit: {
    lid: 'M22 62C42 45 66 34 90 34s48 11 68 28c-20 17-44 28-68 28S42 79 22 62Z',
    detail: 'M59 62c0-10 13-16 31-16s31 6 31 16-13 16-31 16-31-6-31-16Z',
    ornament: 'M24 45C37 25 64 14 94 14c19 0 39 6 54 16M31 92c14 8 36 13 59 13 24 0 48-7 67-21m-12-52 7 1-1-7m-117 61-8 1 2 7',
    pupil: 90, iris: 24,
  },
  etching: {
    lid: 'M27 62C49 34 70 32 90 32s41 2 63 30c-22 25-43 30-63 30S49 87 27 62Z',
    detail: 'M35 63c18 19 35 24 55 24 23 0 40-8 55-24',
    ornament: 'M21 36V19h24m90 0h24v17m0 49v12h-18m-102 0H21V85M85 17h10m-5-5v10',
    pupil: 90, iris: 22,
  },
  wave: {
    lid: 'M21 65c23-12 44-34 72-34 27 0 42 19 65 24-15 23-38 37-65 37-26 0-47-10-72-27Z',
    detail: 'M26 54c26-11 41-32 68-32 15 0 26 6 37 14M48 90c24 15 51 18 81 4',
    ornament: 'M31 25v10m-5-5h10m118 44v18m-9-9h18m-15-65v10m-5-5h10',
    pupil: 96, iris: 21,
  },
}

type EyeMotif = keyof typeof eyeMotifs
type EyeColor = 'rose' | 'lavender' | 'mint'

function HoverLid({ className, children }: { className: string; children: ReactNode }) {
  return <g className={`${className} motion-safe:group-hover/eye:animate-wink`}>{children}</g>
}

function Eye({ className = '', variant = 'rose', motif = 'classic', blinkAt = '0s' }: { className?: string; variant?: EyeColor | 'blue'; motif?: EyeMotif; blinkAt?: string }) {
  const colors = {
    rose: ['#bc216d', '#f578b7', '#ffdeef'],
    lavender: ['#8d6aad', '#b495d3', '#f0e7fb'],
    mint: ['#217e72', '#63c7b8', '#d5f7ef'],
    blue: ['#2f69ad', '#7fb0ea', '#e0eeff'],
  }[variant]
  const { lid, detail, ornament, pupil, iris } = eyeMotifs[motif]
  return (
    <svg viewBox="0 0 180 112" fill="none" aria-hidden="true" className={`group/eye ${className}`}>
      <rect width="180" height="112" fill="transparent" />
      <g stroke={colors[1]} strokeWidth={motif === 'frontLashes' ? '3.2' : '1.5'} strokeLinecap="round">
        <path d={ornament} />
      </g>
      <HoverLid className="origin-[90px_62px]">
        <g className="origin-[90px_62px] motion-safe:animate-blink" style={{ animationDelay: blinkAt }} stroke={colors[0]} strokeWidth={motif === 'classic' || motif === 'frontLashes' ? '3' : '1.8'} strokeLinecap="round" strokeLinejoin="round">
        <path d={lid} fill="white" />
        <circle cx={pupil} cy="62" r={iris} fill={colors[2]} />
        {motif === 'moon' ? (
          <path d={detail} fill={colors[0]} />
        ) : (
          <>
            <circle cx={pupil} cy="62" r={motif === 'orbit' ? '8' : '10'} fill={colors[0]} />
            <circle cx={pupil + 4} cy="58" r="3.4" fill="white" stroke="none" />
            {detail && <path d={detail} strokeWidth="1.25" />}
          </>
        )}
        </g>
      </HoverLid>
    </svg>
  )
}

const newsTags: Record<NewsTag, string> = {
  Publication: 'bg-blush text-berry',
  'Paper award': 'bg-[#fdf8dc] text-[#6b5a1e]',
  Speaking: 'bg-mist text-seafoam-ink',
  Conference: 'bg-[#f2eafb] text-[#604182]',
  'Workshop organizing': 'bg-[#fff0d9] text-[#74471b]',
  'Impact report': 'bg-[#e6f3fb] text-[#205575]',
  Milestone: 'bg-[#f3eef2] text-muted',
}

function NewsRows({ updates }: { updates: NewsItem[] }) {
  return (
    <dl className="space-y-5 sm:space-y-6">
      {updates.map(({ date, text, tags }, index) => (
        <div key={index} className="grid gap-1 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-5">
          <dt className="text-[17px] leading-6 font-bold text-berry">{date}</dt>
          <dd>
            <p className="text-[15px] leading-relaxed text-muted"><RichText text={text} /></p>
            <ul aria-label="Categories" className="mt-1.5 flex list-none flex-wrap gap-1.5" role="list">
              {tags.map(tag => <li key={tag} className={`rounded-full px-2.5 py-1 text-xs leading-tight font-semibold ${newsTags[tag]}`}>{tag}</li>)}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  )
}

// Recent items show just the month; older ones keep the year.
const recentNews = news.slice(0, recentNewsCount).map(item => ({ ...item, date: item.date.replace(/ \d{4}$/, '') }))
const olderNews = news.slice(recentNewsCount)

/** Wavy paper-cutout shapes peeking out from behind the homepage photo. */
function PhotoBackdrop() {
  return (
    <svg aria-hidden="true" viewBox="0 0 436 411" preserveAspectRatio="none" className="pointer-events-none absolute -inset-2.5 h-[calc(100%+1.25rem)] w-[calc(100%+1.25rem)] overflow-visible sm:-inset-5 sm:h-[calc(100%+2.5rem)] sm:w-[calc(100%+2.5rem)]">
      <path fill="#bcd9fb" d="M439 207C436 218 426 228 422 238C418 249 416 258 415 271C414 283 420 300 418 313C416 326 411 342 402 350C394 359 378 362 365 366C352 369 338 368 326 370C314 372 303 376 292 377C281 378 269 378 258 377C247 375 237 370 227 367C216 364 207 361 196 361C185 361 173 365 160 366C148 366 132 367 121 363C110 359 100 349 91 341C82 332 76 321 69 311C61 301 51 292 47 281C42 270 39 257 40 244C42 232 52 218 56 206C60 195 65 186 64 174C64 163 55 152 54 140C52 127 51 114 54 102C57 91 66 81 72 71C78 60 84 49 91 39C98 29 106 17 116 10C126 4 141 1 154 0C166 0 181 6 193 8C205 10 216 13 226 13C237 13 247 9 258 8C269 8 280 6 291 8C301 10 311 16 322 19C332 23 342 26 355 29C368 31 386 29 398 34C410 39 424 47 430 59C435 70 430 89 430 102C429 116 424 129 425 141C426 153 434 162 437 173C439 184 441 196 439 207Z" />
      <path className="fill-seafoam" d="M401 210C403 219 404 229 404 239C403 248 399 257 397 267C395 276 393 285 392 296C391 306 393 319 390 329C387 340 382 351 375 359C369 367 359 373 349 378C340 382 328 385 317 386C307 388 296 389 286 389C276 389 266 389 257 389C247 389 239 389 230 389C221 389 213 389 204 389C195 389 187 390 178 390C169 391 160 391 150 392C140 394 130 395 118 397C107 399 93 403 80 404C66 404 49 406 37 402C25 399 13 391 7 381C1 371 -0 355 -1 341C-1 328 3 314 4 301C4 289 3 280 3 269C3 259 4 248 6 238C8 229 13 219 15 210C17 201 18 193 18 183C17 174 13 164 11 153C9 143 6 131 7 120C8 109 11 98 16 89C21 80 30 73 38 66C45 59 55 53 63 48C72 42 80 36 90 32C99 28 109 24 119 23C129 22 140 24 150 26C160 27 170 32 179 33C188 35 195 35 204 34C213 33 221 28 230 26C240 24 250 21 259 21C269 22 278 25 287 28C296 30 305 35 315 38C324 41 335 43 345 47C356 50 368 54 376 61C385 67 391 77 395 88C398 98 396 111 396 122C395 134 391 145 390 155C390 165 391 174 393 183C394 192 399 201 401 210Z" />
    </svg>
  )
}

/** Shrinks a letter to a thin line down its middle: the white core of the neon tubes. */
function NeonCoreFilters() {
  return (
    <svg aria-hidden="true" className="absolute size-0">
      {([['sm', 1.7, 0.5], ['lg', 3.2, 0.9]] as const).map(([size, radius, blur]) => (
        <filter key={size} id={`neon-core-${size}`}>
          <feMorphology operator="erode" radius={radius} />
          <feGaussianBlur stdDeviation={blur} />
        </filter>
      ))}
    </svg>
  )
}

function Home() {
  const [imageFailed, setImageFailed] = useState(false)
  return (
    <>
      <section aria-labelledby="intro-title" className="grid items-start gap-7 pt-5 pb-5 sm:pt-7 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.48fr)] lg:gap-[4.5rem] lg:pt-9 lg:pb-6">
        <div className="mx-auto w-full max-w-[460px] lg:mt-2">
          <figure className="relative pb-3 pl-3 lg:pb-4 lg:pl-4">
            <PhotoBackdrop />
            <div className="group/eye relative">
              {imageFailed ? (
                <div className="grid aspect-[2320/2165] place-content-center rounded-2xl bg-[#ebdee6] p-5 text-center text-sm font-semibold text-berry">Portrait of Nina Lutz</div>
              ) : (
                <img src={`${import.meta.env.BASE_URL}nina-lutz.webp`} width="1000" height="933" fetchPriority="high" alt="Nina Lutz" onError={() => setImageFailed(true)} className="block h-auto w-full rounded-2xl" />
              )}
              <Eye variant="mint" motif="lashes" className="absolute -bottom-8 -right-3 w-[118px] rotate-[-11deg] sm:w-[147px] lg:-right-7" />
            </div>
          </figure>
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 pl-3 lg:pl-4">
            <a href="#cv" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-blush px-4 text-sm font-bold text-berry hover:bg-[#ffdeee]">View my CV <span aria-hidden="true">→</span></a>
            <a href={links.email} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#e0eeff] px-4 text-sm font-bold text-[#1d4c82] hover:bg-[#d0e6ff]">Email me <MailIcon /></a>
          </div>
        </div>

        <div>
          <div className="mb-5 flex items-center justify-between gap-2 sm:mb-6">
            <NeonCoreFilters />
            <h1 id="intro-title" className="font-display text-[clamp(2.05rem,5vw,3.85rem)] leading-[1.06] font-semibold tracking-[.025em] text-ink">
              Hi, I’m <span className="sr-only">Nina.</span>
              <span aria-hidden="true" className="inline-block whitespace-nowrap">
                {neonName.map(([letter, timing]) => (
                  <span key={letter} className={`relative inline-block font-bold text-neon-letter text-shadow-neon-letter ${timing}`}>
                    {letter}
                    <span className="absolute inset-0 text-white [filter:url(#neon-core-sm)] text-shadow-none lg:[filter:url(#neon-core-lg)]">{letter}</span>
                  </span>
                ))}.
              </span>
            </h1>
            <Eye variant="rose" motif="frontLashes" blinkAt="1.4s" className="hidden w-[104px] shrink-0 sm:block xl:w-[126px]" />
          </div>
          <div className="max-w-[65ch] space-y-3.5 text-base leading-[1.67] text-muted">
            {paragraphs(bio).map((text, index) => (
              <p key={index}><RichText text={text} /></p>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="news-title" className="pb-12">
        <div className="mb-5 flex items-center justify-between border-b-[3px] border-rose-line pb-2">
          <h2 id="news-title" className="font-display text-[2.65rem] leading-tight tracking-[-.045em] text-black">News<span className="text-berry">.</span></h2>
          <Eye variant="lavender" motif="moon" blinkAt="2.7s" className="w-[76px] -rotate-6 sm:w-[93px]" />
        </div>
        <NewsRows updates={recentNews} />
        <details className="group mt-4">
          <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 rounded-full px-3 text-sm font-bold text-berry hover:bg-blush [&::-webkit-details-marker]:hidden">
            <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m4 6 4 4 4-4" /></svg>
            <span className="group-open:hidden">Show older updates</span><span className="hidden group-open:inline">Hide older updates</span>
          </summary>
          <div className="mt-3"><NewsRows updates={olderNews} /></div>
          <button
            type="button"
            onClick={event => {
              const details = event.currentTarget.closest('details')
              const summary = details?.querySelector('summary')
              if (!details || !summary) return
              details.open = false
              // Keep the reader's place: the list above this button just collapsed.
              summary.focus({ preventScroll: true })
              summary.scrollIntoView({ block: 'nearest' })
            }}
            className="mt-4 flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-full px-3 text-sm font-bold text-berry hover:bg-blush"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 rotate-180" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m4 6 4 4 4-4" /></svg>
            Hide older updates
          </button>
        </details>
      </section>
    </>
  )
}

const researchStyles: Record<ResearchTheme, { tile: string; pill: string; line: string }> = {
  blue: { tile: 'bg-[#e0eeff] text-[#1d4c82] group-hover:bg-[#d0e6ff]', pill: 'bg-[#e0eeff] text-[#1d4c82]', line: 'bg-[#689fe3]' },
  lavender: { tile: 'bg-[#eee5fb] text-[#543779] group-hover:bg-[#e6d7f8]', pill: 'bg-[#eee5fb] text-[#543779]', line: 'bg-[#a085c5]' },
  mint: { tile: 'bg-[#dff6ef] text-[#155e54] group-hover:bg-[#c9efe4]', pill: 'bg-[#dff6ef] text-[#155e54]', line: 'bg-[#67bead]' },
}

function ResearchEye({ theme }: { theme: ResearchTheme }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 148 80" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="group/eye h-[60px] w-[111px] shrink-0">
      <rect width="148" height="80" fill="transparent" stroke="none" />
      {theme === 'blue' ? (
        <>
          <path d="M30 30l-6-10m19 2-4-12m19 7L56 4m18 11V3m16 14 2-13m13 18 4-12m9 20 6-10M14 54v10m-5-5h10m111 0v10m-5-5h10" />
          <HoverLid className="origin-[74px_43px]">
            <g className="origin-[74px_43px] motion-safe:group-hover:animate-wink motion-safe:group-focus-visible:animate-wink">
            <g className="origin-[74px_43px] motion-safe:animate-blink">
              <path d="M17 44c16-15 36-25 57-25s41 10 57 25C112 60 94 67 74 67S36 60 17 44Z" fill="#f6fbff" />
              <circle cx="74" cy="43" r="18" />
              <path d="M74 32c0 6 5 11 11 11-6 0-11 5-11 11 0-6-5-11-11-11 6 0 11-5 11-11Z" fill="currentColor" />
            </g>
            </g>
          </HoverLid>
        </>
      ) : theme === 'lavender' ? (
        <>
          <path d="M14 27V11h16m88 0h16v16m0 27v16h-16m-88 0H14V54M74 7v8m0 51v8M9 40h9m112 0h9" />
          <HoverLid className="origin-[74px_40px]">
            <g className="origin-[74px_40px] motion-safe:animate-blink" style={{ animationDelay: '2s' }}>
            <path d="M25 40c12-12 30-21 49-21s37 9 49 21c-12 12-30 21-49 21s-37-9-49-21Z" fill="#f9f5ff" />
            <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:translate-x-[9px] motion-safe:group-focus-visible:translate-x-[9px]">
              <circle cx="74" cy="40" r="15" />
              <circle cx="74" cy="40" r="8" />
              <path d="M74 27v26M61 40h26" strokeWidth="1" />
              <circle cx="74" cy="40" r="3" fill="currentColor" />
            </g>
            </g>
          </HoverLid>
        </>
      ) : (
        <>
          <path d="M10 28C29 8 51 9 63 13m22 0c12-4 34-5 53 15M10 52c19 20 41 19 53 15m22 0c12 4 34 5 53-15" />
          <circle cx="14" cy="40" r="2.5" fill="currentColor" />
          <circle cx="134" cy="40" r="2.5" fill="currentColor" />
          <HoverLid className="origin-[74px_40px]">
            <g className="origin-[74px_40px] motion-safe:animate-blink" style={{ animationDelay: '4s' }}>
            <path d="M23 40c16-14 34-22 51-22s35 8 51 22C109 54 91 62 74 62s-35-8-51-22Z" fill="#f2fffb" />
            <circle cx="74" cy="40" r="16" />
            <g className="origin-[74px_40px] motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:rotate-90 motion-safe:group-focus-visible:rotate-90">
              <path d="m65 47 9-7 9-8m-9 8 10 6" />
              <path d="M65 47h.01M74 40h.01M83 32h.01M84 46h.01" strokeWidth="5" />
            </g>
            </g>
          </HoverLid>
        </>
      )}
    </svg>
  )
}

const pageMotifs: Record<EyeColor, EyeMotif> = { rose: 'orbit', lavender: 'etching', mint: 'wave' }

function PageIntro({ title, children, variant = 'rose' }: { title: string; children: ReactNode; variant?: EyeColor }) {
  return (
    <section className="relative pt-12 pb-5 sm:pt-16 sm:pb-7">
      <h1 className="peer w-fit font-display text-[clamp(2.8rem,7.5vw,5.05rem)] leading-none tracking-[-.035em]">{title}<span className="text-berry">.</span></h1>
      <p className="mt-5 max-w-[620px] text-[17px] leading-relaxed text-muted sm:pr-5">{children}</p>
      <Eye variant={variant} motif={pageMotifs[variant]} className="absolute top-11 right-2 hidden w-[135px] rotate-6 motion-safe:transition-transform motion-safe:duration-300 motion-safe:peer-hover:-rotate-6 sm:block md:w-[174px]" />
    </section>
  )
}

const sectionEyes: Record<ResearchTheme, [EyeMotif, EyeMotif, EyeMotif]> = {
  blue: ['lashes', 'orbit', 'moon'],
  lavender: ['etching', 'frontLashes', 'wave'],
  mint: ['moon', 'wave', 'lashes'],
}

/** Decorative eyes beside a research section: on the right, or the left when flipped. Hidden when there's no room. */
function SectionEyes({ theme, flip }: { theme: ResearchTheme; flip: boolean }) {
  const [first, second, third] = sectionEyes[theme]
  const [near, far] = flip ? ['self-start', 'self-end'] : ['self-end', 'self-start']
  return (
    <div aria-hidden="true" className={`absolute top-1/2 hidden w-[150px] -translate-y-1/2 flex-col lg:flex xl:w-[270px] ${flip ? 'left-0' : 'right-0'}`}>
      <Eye variant={theme} motif={first} blinkAt="0.5s" className={`w-[58%] rotate-6 ${near}`} />
      <Eye variant={theme} motif={second} blinkAt="2.2s" className={`w-[72%] -rotate-6 ${far}`} />
      <Eye variant={theme} motif={third} blinkAt="4.6s" className={`w-[46%] rotate-3 ${near}`} />
    </div>
  )
}

function Research({ activeSection }: { activeSection?: string }) {
  return (
    <>
      <PageIntro title="Research"><RichText text={pageText.research_intro} /></PageIntro>
      <nav aria-label="Research sections" className="grid gap-3 pt-3 pb-10 sm:gap-4 md:grid-cols-3 md:pb-14">
        {areas.map(area => (
          <a
            key={area.id}
            href={`#research/${area.id}`}
            aria-current={activeSection === area.id ? 'location' : undefined}
            onClick={event => {
              if (activeSection === area.id) {
                event.preventDefault()
                const target = document.getElementById(area.id)
                target?.focus({ preventScroll: true })
                target?.scrollIntoView()
              }
            }}
            className="group flex w-full flex-col rounded-xl"
          >
            <div className={`pointed-card flex w-full flex-1 flex-col items-start justify-between gap-3 rounded-t-xl px-5 pt-5 pb-14 transition-[background-color,--dip] duration-300 motion-safe:group-hover:animate-point-dip motion-safe:group-hover:[--dip:9px] motion-safe:group-focus-visible:animate-point-dip motion-safe:group-focus-visible:[--dip:9px] ${researchStyles[area.color].tile}`}>
              <ResearchEye theme={area.color} />
              <div className="w-full">
                <p className="font-display text-[1.45rem] leading-[1.15] font-medium tracking-tight">{area.title}</p>
                <p className="mt-2 text-sm leading-relaxed">{area.summary}</p>
              </div>
            </div>
          </a>
        ))}
      </nav>
      <div className="space-y-10 pb-14 sm:space-y-12">
        {areas.map((area, index) => (
          <section key={area.id} id={area.id} tabIndex={-1} aria-labelledby={`${area.id}-title`} className={`relative scroll-mt-6 ${index % 2 === 1 ? 'lg:pl-[178px] xl:pl-[320px]' : ''}`}>
            <SectionEyes theme={area.color} flip={index % 2 === 1} />
            <h2 id={`${area.id}-title`} className="font-display text-3xl leading-tight tracking-[-.04em] sm:text-[2.4rem]">{area.title}</h2>
            <div aria-hidden="true" className={`mt-3.5 h-[3px] w-16 rounded-full ${researchStyles[area.color].line}`} />
            <div className="mt-3 max-w-[750px] space-y-3 text-base leading-relaxed text-muted">{paragraphs(area.body).map((text, index) => <p key={index}><RichText text={text} /></p>)}</div>
            <div className="relative mt-3 flex flex-wrap items-center gap-x-5">
              <p id={`${area.id}-examples`} className={`rounded-full px-2.5 py-1 text-xs font-bold ${researchStyles[area.color].pill}`}>Some examples</p>
              <ul role="list" aria-labelledby={`${area.id}-examples`} className="contents">
                {area.links.map(({ text, url }) => <li key={url}><a className={`inline-flex min-h-11 items-center gap-1.5 text-sm ${inlineLink}`} {...linkTo(url)}>{text} <span aria-hidden="true">↗</span></a></li>)}
              </ul>
            </div>
          </section>
        ))}
      </div>
    </>
  )
}

function Publications() {
  return (
    <>
      <PageIntro title="Publications" variant="lavender"><RichText text={pageText.publications_intro} /></PageIntro>
      <div className="pb-14">
        {[...new Set(publications.map(paper => paper.year))].map(year => (
          <section key={year} aria-label={`${year} publications`} className="grid border-b border-line pt-4 pb-3 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-4">
            <h2 className="pt-3 font-display text-3xl text-berry">{year}</h2>
            <ul>
              {publications.filter(paper => paper.year === year).map(paper => (
                <li key={paper.id} className="py-4">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-berry">
                    <span className={`rounded-full px-2 py-0.5 text-xs ${paper.id.startsWith('J') ? 'bg-mist text-seafoam-ink' : 'bg-[#eee5fb] text-[#543779]'}`} title="CV publication identifier">{paper.id}</span>
                    {paper.venue}
                    {paper.award && <span className={`rounded-full px-2.5 py-1 text-xs ${newsTags['Paper award']}`}>{paper.award}</span>}
                  </p>
                  <h3 className="mt-1.5 font-display text-[1.4rem] leading-snug tracking-tight"><a {...linkTo(paper.url)} className="inline-flex min-h-11 items-center gap-2 hover:text-berry hover:underline">{paper.title} <span aria-hidden="true" className="text-base text-berry">↗</span></a></h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    {paper.authors.split(/(\b(?:Nina|N\.) Lutz\b\*?)/).map((part, index) =>
                      index % 2 ? <strong key={index} className="font-bold text-ink">{part}</strong> : part,
                    )}
                    {paper.authors.includes('*') && <strong className="font-bold text-ink"> *Co-first authors</strong>}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}

function CV() {
  return (
    <>
      <PageIntro title="CV" variant="mint"><RichText text={pageText.cv_intro} /></PageIntro>
      <div className="flex flex-wrap gap-x-4 gap-y-2 pt-5 pb-14">
        <a {...linkTo(links.cv)} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-berry px-5 text-sm font-bold text-white hover:bg-[#862347]">Open living CV <span aria-hidden="true">↗</span></a>
        <a {...linkTo(links.pdf)} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-blush px-5 text-sm font-bold text-berry hover:bg-[#ffdeee]"><span>Open PDF <span className="font-medium">(updated {pageText.pdf_cv_updated})</span></span> <span aria-hidden="true">↗</span></a>
        <a href={links.email} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-mist px-5 text-sm font-bold text-seafoam-ink hover:bg-seafoam">
          Email me
          <MailIcon />
        </a>
      </div>
    </>
  )
}

export default function App() {
  const headerRef = useRef<HTMLElement>(null)
  const [compact, setCompact] = useState(false)
  const [route, setRoute] = useState(() => window.location.hash.slice(1))
  const [slug, section] = route.split('/')
  const page = pages.find(item => item.toLowerCase() === slug) ?? 'Home'

  useLayoutEffect(() => {
    const header = headerRef.current
    if (!header) return
    const root = document.documentElement
    const syncHeaderHeight = () => root.style.setProperty('--site-header-height', `${header.offsetHeight}px`)
    syncHeaderHeight()
    const observer = new ResizeObserver(syncHeaderHeight)
    observer.observe(header)
    return () => {
      observer.disconnect()
      root.style.removeProperty('--site-header-height')
    }
  }, [])

  // The header shrinks once the page scrolls. The two thresholds stop it flickering in between.
  useEffect(() => {
    function syncCompact() { setCompact(current => window.scrollY > (current ? 8 : 40)) }
    syncCompact()
    window.addEventListener('scroll', syncCompact, { passive: true })
    return () => window.removeEventListener('scroll', syncCompact)
  }, [])

  useEffect(() => {
    function syncRoute() { setRoute(window.location.hash.slice(1)) }
    window.addEventListener('hashchange', syncRoute)
    return () => window.removeEventListener('hashchange', syncRoute)
  }, [])

  useEffect(() => {
    document.title = page === 'Home' ? 'Nina Lutz — Social Computing & HCI Researcher' : `${page} — Nina Lutz`
    const target = page === 'Research' && section ? document.getElementById(section) : null
    if (target) {
      target.focus({ preventScroll: true })
      target.scrollIntoView()
    } else if (route) {
      window.scrollTo(0, 0)
    }
  }, [page, route, section])

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" onClick={event => {
        event.preventDefault()
        const main = document.getElementById('main')
        main?.focus({ preventScroll: true })
        main?.scrollIntoView()
      }} className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-30 focus:rounded-full focus:bg-white focus:px-4 focus:py-3">Skip to content</a>
      {/* The bottom margin gives back the height the header loses, so the page doesn't jump. */}
      <header ref={headerRef} className={`sticky top-0 z-20 border-t-[3px] border-hot-pink bg-white shadow-[0_1px_0_var(--color-line)] transition-[margin] duration-200 ${compact ? 'mb-4 sm:mb-[23px]' : 'mb-0'}`}>
        <div className={`mx-auto flex w-full items-center justify-between gap-x-1 px-4 min-[360px]:px-6 sm:gap-x-6 transition-[max-width,min-height,padding] duration-200 sm:px-10 lg:px-12 ${compact ? 'max-w-[1120px] py-1 sm:min-h-[54px]' : 'max-w-[1200px] py-2 sm:min-h-[77px]'}`}>
          <a href="#home" className={`inline-flex items-center gap-2 text-ink transition-[min-height] duration-200 ${compact ? 'min-h-9' : 'min-h-11'}`} aria-label="Nina Lutz, home">
            <Eye className={`shrink-0 transition-[width] duration-200 ${compact ? 'w-[36px] sm:w-[40px]' : 'w-[40px] sm:w-[49px]'}`} />
            <span className={`hidden font-display leading-none font-semibold whitespace-nowrap sm:inline tracking-tight transition-[font-size] duration-200 ${compact ? 'text-[1.4rem]' : 'text-[1.65rem]'}`}>Nina Lutz<span className="text-berry">.</span></span>
          </a>
          <nav aria-label="Main navigation" className="flex items-center sm:gap-x-2">
            {pages.map(item => (
              <a key={item} href={`#${item.toLowerCase()}`} aria-current={page === item ? 'page' : undefined} className={`inline-flex items-center justify-center rounded-full px-1.5 text-[13px] font-bold min-[360px]:px-2 sm:text-sm transition-[color,background-color,min-height] duration-200 sm:px-3 md:px-4 ${compact ? 'min-h-9' : 'min-h-11'} ${page === item ? 'bg-blush text-berry' : 'text-muted hover:bg-blush hover:text-berry'}`}>{item}</a>
            ))}
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1} className={`${wrap} flex-1`}>
        {page === 'Home' && <Home />}
        {page === 'Research' && <Research activeSection={section} />}
        {page === 'Publications' && <Publications />}
        {page === 'CV' && <CV />}
      </main>
      <footer className="bg-[#fdf9fb]">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-x-5 py-4 text-sm text-muted`}>
          <p><RichText text={pageText.footer} /></p>
          <div className="flex gap-5">
            <a href={links.email} className="inline-flex min-h-11 items-center font-bold text-berry hover:underline">Email</a>
            <a {...linkTo(links.linkedin)} className="inline-flex min-h-11 items-center gap-1 font-bold text-berry hover:underline">LinkedIn <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </footer>
    </div>
  )
}
