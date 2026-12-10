import { useState } from 'react'
import Markdown from 'react-markdown'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'
const DECK_SIZE = 15

function CardBack({ number, hint }) {
  return <div className="card-back-border">
    {number && <span className="result-card-number">{String(number).padStart(2, '0')}</span>}
    <span className="back-decoration">✦</span>
    <span className="back-moon">☾</span>
    <span className="back-symbol">☼</span>
    <span className="back-decoration">✧</span>
    <span className="back-title">TAROT</span>
    {hint && <span className="back-hint">{hint}</span>}
  </div>
}

function App() {
  const [question, setQuestion] = useState('')
  const [reading, setReading] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [chosen, setChosen] = useState([])
  const [revealed, setRevealed] = useState([])
  const [shuffle, setShuffle] = useState(0)
  const cards = reading?.drawn_cards || []
  const allChosen = cards.length > 0 && chosen.length === cards.length
  const allRevealed = allChosen && revealed.length === cards.length

  async function handleSubmit(event) {
    event.preventDefault()
    const trimmedQuestion = question.trim()
    if (!trimmedQuestion) { setError('Пожалуйста, напиши свой вопрос.'); return }
    setLoading(true)
    setError('')
    setReading(null)
    setChosen([])
    setRevealed([])
    try {
      const response = await fetch(`${API_URL}/readings/`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmedQuestion, card_count: 3 }),
        signal: AbortSignal.timeout(60000),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || data.error || 'Не удалось создать расклад.')
      if (!Array.isArray(data.drawn_cards) || data.drawn_cards.length !== 3) throw new Error('Сервер не вернул три карты.')
      setReading(data)
    } catch (err) {
      setError(err.name === 'TypeError' ? 'Не удалось подключиться к серверу. Проверь, запущен ли Django.' : err.name === 'TimeoutError' ? 'Сервер слишком долго отвечает.' : err.message)
    } finally { setLoading(false) }
  }

  function chooseCard(index) {
    setChosen(previous => previous.includes(index) || previous.length >= cards.length ? previous : [...previous, index])
  }
  function revealCard(id) {
    if (allChosen) setRevealed(previous => previous.includes(id) ? previous : [...previous, id])
  }
  function reset() {
    setReading(null); setChosen([]); setRevealed([]); setQuestion(''); setError('')
    document.getElementById('reading')?.scrollIntoView({ behavior: 'smooth' })
  }

  return <div className="site">
    <header className="header">
      <a href="#" className="logo"><span className="logo-symbol">✧</span>TAROT</a>
      <nav className="navigation"><a href="#about">О проекте</a><a href="#how">Как это работает</a></nav>
      <a href="#reading" className="header-button">Начать гадание</a>
    </header>
    <main>
      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">✧ ПРОСТРАНСТВО ТВОЕЙ ИНТУИЦИИ ✧</p>
          <h1>Загляни за<br/><span>завесу тайн</span></h1>
          <p className="hero-description">Карты Таро помогут взглянуть на привычные вещи с новой стороны. Задай свой вопрос и открой символический смысл карт.</p>
          <a href="#reading" className="main-button">Начать гадание <span>✧</span></a>
          <p className="hero-note">Твой вопрос. Твои карты. Твоя история.</p>
        </div>
        <div className="hero-art">
          <div className="orbit orbit-one"/><div className="orbit orbit-two"/>
          <div className="tarot-card"><div className="card-inner"><span className="card-star">✦</span><span className="card-moon">☾</span><div className="card-symbol">☼</div><span className="card-decoration">✧</span><span className="card-title">THE MYSTERY</span></div></div>
          <span className="floating-star star-one">✦</span><span className="floating-star star-two">✧</span><span className="floating-star star-three">✦</span>
        </div>
      </section>
      <section className="about" id="about"><p className="eyebrow">ТВОЁ ПУТЕШЕСТВИЕ НАЧИНАЕТСЯ ЗДЕСЬ</p><h2>Прислушайся к символам</h2><p>Каждый расклад — это возможность остановиться, задуматься и посмотреть на свой вопрос под другим углом.</p></section>
      <section className="how" id="how"><h2>Как это работает?</h2><div className="steps">
        <div className="step"><span>01</span><h3>Задай вопрос</h3><p>Подумай о том, что тебя волнует.</p></div>
        <div className="step"><span>02</span><h3>Вытяни карты</h3><p>Выбери три закрытые карты из виртуальной колоды.</p></div>
        <div className="step"><span>03</span><h3>Получи толкование</h3><p>Изучи значения карт и их символику.</p></div>
      </div></section>
      <section className="reading" id="reading">
        <p className="eyebrow">ТВОЯ ИСТОРИЯ НАЧИНАЕТСЯ</p><h2>Готова открыть карты?</h2>
        <p className="reading-description">Сосредоточься на том, что тебя волнует, и сформулируй свой вопрос.</p>
        <form className="reading-form" onSubmit={handleSubmit}>
          <textarea name="question" placeholder="Напиши свой вопрос..." aria-label="Твой вопрос" rows="3" maxLength="1000" required value={question} onChange={event => setQuestion(event.target.value)}/>
          <button type="submit" className="main-button" disabled={loading}>{loading ? 'Карты выбираются...' : 'Продолжить'} <span>✧</span></button>
        </form>
        {error && <p className="reading-error" role="alert">{error}</p>}
        {reading && <div className="reading-result">
          <p className="eyebrow">ТВОЙ РАСКЛАД</p><h2>{allChosen ? 'Карты раскрывают свои тайны' : 'Доверься своей интуиции'}</h2>
          <p className="result-question">Твой вопрос: «{reading.question}»</p>
          {!allChosen && <div className="deck-stage">
            <p className="reveal-instruction">Вытяни три карты из колоды</p>
            <div className="deck-fan" key={shuffle}>
              {Array.from({ length: DECK_SIZE }, (_, index) => <button type="button" key={index} className={`deck-card ${chosen.includes(index) ? 'deck-card-taken' : ''}`} style={{ '--offset': index - (DECK_SIZE - 1) / 2, '--bend': Math.pow(index - (DECK_SIZE - 1) / 2, 2) }} disabled={chosen.includes(index)} onClick={() => chooseCard(index)} aria-label={`Вытянуть карту ${index + 1}`}><CardBack/></button>)}
            </div>
            <p className="reveal-progress" aria-live="polite">Выбрано {chosen.length} из {cards.length}</p>
            <button type="button" className="deck-shuffle" onClick={() => { setChosen([]); setShuffle(n => n + 1) }}>✧ Перемешать колоду</button>
          </div>}
          {allChosen && <><p className="reveal-instruction">{allRevealed ? 'Все карты раскрыты' : 'Нажми на каждую карту, чтобы раскрыть её тайну'}</p><p className="reveal-progress" aria-live="polite">Открыто {revealed.length} из {cards.length}</p></>}
          <div className="result-cards">
            {cards.map((drawnCard, index) => {
              const card = drawnCard.card
              const isRevealed = revealed.includes(drawnCard.id)
              const isReversed = drawnCard.is_reversed
              return <article className="result-card" key={drawnCard.id}>
                {chosen.length <= index ? <div className="deck-slot"><span>+</span><small>Карта {index + 1}</small></div> : <button type="button" className={`flip-card drawn-arrival ${isRevealed ? 'is-revealed' : ''}`} disabled={!allChosen || isRevealed} onClick={() => revealCard(drawnCard.id)} aria-label={isRevealed ? card.name : `Открыть карту ${index + 1}`}>
                  <div className="flip-card-inner">
                    <div className="flip-card-back" aria-hidden={isRevealed}><CardBack number={index + 1} hint={allChosen ? 'Нажми, чтобы открыть' : 'Карта выбрана'}/></div>
                    <div className="flip-card-front" aria-hidden={!isRevealed}><img src={`/cards/${card.id}.jpg`} alt={card.name} className={`tarot-image ${isReversed ? 'reversed' : ''}`} onError={event => { event.currentTarget.style.display = 'none'; event.currentTarget.nextElementSibling.hidden = false }}/><span hidden className="image-fallback">{card.name}</span></div>
                  </div>
                </button>}
                {isRevealed && <div className="card-details"><h3>{card.name}</h3><span className="result-card-orientation">{isReversed ? 'Перевёрнутая' : 'Прямая'}</span><p className="result-card-meaning">{(isReversed ? card.reversed_meaning : card.upright_meaning) || 'Описание этой карты пока не добавлено.'}</p></div>}
              </article>
            })}
          </div>
          {allRevealed && (
            <>
              {reading.interpretation ? (
                <div className="ai-interpretation">
                  <p className="eyebrow">✧ ПОСЛАНИЕ КАРТ ✧</p>
                  <h3>Толкование расклада</h3>
                  <div className="interpretation-text">
                    <Markdown skipHtml disallowedElements={['img']}>
                      {reading.interpretation}
                    </Markdown>
                  </div>
                </div>
              ) : (
                <p className="ai-placeholder">Значения карт уже доступны. Персональное толкование появится после подключения AI-части.</p>
              )}
              <button type="button" className="main-button new-reading-button" onClick={reset}>Новый расклад <span>✧</span></button>
            </>
          )}
        </div>}
      </section>
    </main>
    <footer className="footer"><span>✧ TAROT ✧</span><p>Пространство символов и самопознания</p></footer>
  </div>
}
export default App
