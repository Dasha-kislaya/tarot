
import { useState } from 'react'
import './App.css'

const API_URL = 'http://127.0.0.1:8000/api'

// Тестовые карты для демонстрационного режима
const DEMO_CARDS = [
  {
    id: 1,
    position: 1,
    is_reversed: false,
    card: {
      name: 'Верховная Жрица',
      upright_meaning:
        'Интуиция, мудрость и скрытые знания. Прислушайся к своему внутреннему голосу и доверься чувствам.',
      reversed_meaning:
        'Неуверенность, игнорирование интуиции и скрытая информация.',
    },
  },
  {
    id: 2,
    position: 2,
    is_reversed: false,
    card: {
      name: 'Звезда',
      upright_meaning:
        'Надежда, вдохновение и новые возможности. Впереди период восстановления и позитивных перемен.',
      reversed_meaning:
        'Сомнения, потеря веры в себя и временное разочарование.',
    },
  },
  {
    id: 3,
    position: 3,
    is_reversed: true,
    card: {
      name: 'Луна',
      upright_meaning:
        'Тайны, подсознание и неоднозначность. Не всё является таким, каким кажется на первый взгляд.',
      reversed_meaning:
        'Постепенное прояснение ситуации, освобождение от страхов и иллюзий.',
    },
  },
]

function App() {
  const [question, setQuestion] = useState('')
  const [reading, setReading] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()

    const trimmedQuestion = question.trim()

    if (!trimmedQuestion) {
      setError('Пожалуйста, напиши свой вопрос.')
      return
    }

    setLoading(true)
    setError('')
    setReading(null)

    try {
      const response = await fetch(`${API_URL}/readings/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: trimmedQuestion,
          card_count: 3,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail ||
          data.error ||
          'Не удалось создать расклад. Попробуй ещё раз.'
        )
      }

      setReading(data)
    } catch (err) {
      if (err.name === 'TypeError') {
        // Демонстрационный режим, если сервер недоступен
        setReading({
          question: trimmedQuestion,
          drawn_cards: DEMO_CARDS,
          interpretation:
            'Этот расклад предлагает тебе прислушаться к интуиции, не бояться перемен и внимательнее относиться к своим чувствам. Верховная Жрица напоминает о внутренней мудрости, Звезда символизирует надежду и новые возможности, а перевёрнутая Луна говорит о постепенном освобождении от страхов и сомнений. Не торопись с решениями и доверься себе.',
          isDemo: true,
        })

        setError('')
      } else {
        setError(err.message)
      }
    } finally {
      setLoading(false)
    }
  }

  function getCardMeaning(card, isReversed) {
    return isReversed
      ? card.reversed_meaning
      : card.upright_meaning
  }

  return (
    <div className="site">
      <header className="header">
        <a href="#" className="logo">
          <span className="logo-symbol">✧</span>
          TAROT
        </a>

        <nav className="navigation">
          <a href="#about">О проекте</a>
          <a href="#how">Как это работает</a>
        </nav>

        <a href="#reading" className="header-button">
          Начать гадание
        </a>
      </header>

      <main>
        {/* Главный экран */}
        <section className="hero">
          <div className="hero-content">
            <p className="eyebrow">
              ✧ ПРОСТРАНСТВО ТВОЕЙ ИНТУИЦИИ ✧
            </p>

            <h1>
              Загляни за
              <br />
              <span>завесу тайн</span>
            </h1>

            <p className="hero-description">
              Карты Таро помогут взглянуть на привычные
              вещи с новой стороны. Задай свой вопрос
              и открой символический смысл карт.
            </p>

            <a href="#reading" className="main-button">
              Начать гадание <span>✧</span>
            </a>

            <p className="hero-note">
              Твой вопрос. Твои карты. Твоя история.
            </p>
          </div>

          <div className="hero-art">
            <div className="orbit orbit-one"></div>
            <div className="orbit orbit-two"></div>

            <div className="tarot-card">
              <div className="card-inner">
                <span className="card-star">✦</span>
                <span className="card-moon">☾</span>

                <div className="card-symbol">☼</div>

                <span className="card-decoration">✧</span>
                <span className="card-title">THE MYSTERY</span>
              </div>
            </div>

            <span className="floating-star star-one">✦</span>
            <span className="floating-star star-two">✧</span>
            <span className="floating-star star-three">✦</span>
          </div>
        </section>

        {/* О проекте */}
        <section className="about" id="about">
          <p className="eyebrow">
            ТВОЁ ПУТЕШЕСТВИЕ НАЧИНАЕТСЯ ЗДЕСЬ
          </p>

          <h2>Прислушайся к символам</h2>

          <p>
            Каждый расклад — это возможность остановиться,
            задуматься и посмотреть на свой вопрос под другим углом.
          </p>
        </section>

        {/* Как работает гадание */}
        <section className="how" id="how">
          <h2>Как это работает?</h2>

          <div className="steps">
            <div className="step">
              <span>01</span>
              <h3>Задай вопрос</h3>
              <p>Подумай о том, что тебя волнует.</p>
            </div>

            <div className="step">
              <span>02</span>
              <h3>Открой карты</h3>
              <p>Система случайным образом выберет три карты.</p>
            </div>

            <div className="step">
              <span>03</span>
              <h3>Получи толкование</h3>
              <p>Изучи значения карт и их символику.</p>
            </div>
          </div>
        </section>

        {/* Форма гадания */}
        <section className="reading" id="reading">
          <p className="eyebrow">
            ТВОЯ ИСТОРИЯ НАЧИНАЕТСЯ
          </p>

          <h2>Готова открыть карты?</h2>

          <p className="reading-description">
            Сосредоточься на том, что тебя волнует,
            и сформулируй свой вопрос.
          </p>

          <form
            className="reading-form"
            onSubmit={handleSubmit}
          >
            <textarea
              name="question"
              placeholder="Напиши свой вопрос..."
              rows="3"
              maxLength="1000"
              required
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
            />

            <button
              type="submit"
              className="main-button"
              disabled={loading}
            >
              {loading ? 'Карты раскрываются...' : 'Продолжить'}
              <span>✧</span>
            </button>
          </form>

          {error && (
            <p className="reading-error" role="alert">
              {error}
            </p>
          )}

          {/* Результат гадания */}
          {reading && (
            <div className="reading-result">
              <p className="eyebrow">ТВОЙ РАСКЛАД</p>

              {reading.isDemo && (
                <p className="demo-notice">
                  Демонстрационный режим · Используются тестовые карты
                </p>
              )}

              <h2>Карты раскрывают свои тайны</h2>

              <p className="result-question">
                Твой вопрос: «{reading.question}»
              </p>

              <div className="result-cards">
                {reading.drawn_cards?.map((drawnCard) => {
                  const card = drawnCard.card
                  const isReversed = drawnCard.is_reversed

                  return (
                    <article
                      className="result-card"
                      key={drawnCard.id}
                    >
                      <div className="result-card-frame">
                        <span className="result-card-number">
                          {String(drawnCard.position).padStart(2, '0')}
                        </span>

                        <span className="result-card-symbol">
                          ✧
                        </span>

                        <h3>{card.name}</h3>

                        <span className="result-card-orientation">
                          {isReversed ? 'Перевёрнутая' : 'Прямая'}
                        </span>
                      </div>

                      <p className="result-card-meaning">
                        {getCardMeaning(card, isReversed) ||
                          'Описание этой карты пока не добавлено.'}
                      </p>
                    </article>
                  )
                })}
              </div>

              {reading.interpretation ? (
                <div className="ai-interpretation">
                  <h3>Толкование расклада</h3>
                  <p>{reading.interpretation}</p>
                </div>
              ) : (
                <p className="ai-placeholder">
                  Значения карт уже доступны. Персональное толкование
                  с помощью ИИ добавим после подключения AI-части.
                </p>
              )}
            </div>
          )}
        </section>
      </main>

      {/* Подвал */}
      <footer className="footer">
        <span>✧ TAROT ✧</span>
        <p>Пространство символов и самопознания</p>
      </footer>
    </div>
  )
}

export default App
