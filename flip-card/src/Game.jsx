import './App.css'
import Card from './Card.jsx'
import { useEffect, useRef, useState } from 'react'
import { LEVELS, INTRO_DURATION_MS, MISMATCH_DELAY_MS } from './gameConfig.js'

const initialCards = [
    { id: 1, value: 'chimcanhcut', image: '/images/card-front-1.png' },
    { id: 2, value: 'chimcanhcut', image: '/images/card-front-2.png' },
    { id: 3, value: 'khunglong', image: '/images/card-front-3.png' },
    { id: 4, value: 'khunglong', image: '/images/card-front-4.png' },
    { id: 5, value: 'convoi', image: '/images/card-front-5.png' },
    { id: 6, value: 'convoi', image: '/images/card-front-6.png' },
    { id: 7, value: 'conmeo', image: '/images/card-front-7.png' },
    { id: 8, value: 'conmeo', image: '/images/card-front-8.png' },
    { id: 9, value: 'conmeohong', image: '/images/card-front-9.png' },
    { id: 10, value: 'conmeohong', image: '/images/card-front-10.png' },
    { id: 11, value: 'conma', image: '/images/card-front-11.png' },
    { id: 12, value: 'conma', image: '/images/card-front-12.png' },
    { id: 13, value: 'conmeo', image: '/images/card-front-13.png' },
    { id: 14, value: 'conmeo', image: '/images/card-front-14.png' },
    { id: 15, value: 'convoi', image: '/images/card-front-15.png' },
    { id: 16, value: 'convoi', image: '/images/card-front-16.png' },
]



function shuffleCards(cards) {
    const shuffled = [...cards]

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))

        const temporary = shuffled[i]
        shuffled[i] = shuffled[j]
        shuffled[j] = temporary
    }

    return shuffled
}

function Game({ onExit }) {
    const [level, setLevel] = useState(1)
    const config = LEVELS[level - 1]
    const maxMoves = config.maxMoves
    const [openedCards, setOpenCards] = useState([])
    const [matchedCards, setMatchedCards] = useState([])
    const [moves, setMoves] = useState(0)
    const [cards, setCards] = useState(() => shuffleCards(initialCards.slice(0, LEVELS[0].cardCount)))
    const [phase, setPhase] = useState('intro')
    const [timeLeft, setTimeLeft] = useState(LEVELS[0].durationSeconds)
    const deadlineRef = useRef(null)
    const mismatchTimerRef = useRef(null)
    const resultHeadingRef = useRef(null)

    useEffect(() => {
        if (phase !== 'intro') return

        const timer = setTimeout(() => {
            setPhase('playing')
        }, INTRO_DURATION_MS)

        return () => clearTimeout(timer)
    }, [phase, level])

    // Hủy lịch úp thẻ khi rời màn game để không tác động vào ván cũ.
    useEffect(() => {
        return () => clearTimeout(mismatchTimerRef.current)
    }, [])


    function handleCardClick(card) {
        if (phase !== 'playing' || isFinished) return

        // Kiểm tra mốc giờ thực tế, kể cả khi tab nền làm chậm bộ hẹn giờ.
        if (deadlineRef.current === null) return
        if (Date.now() >= deadlineRef.current) {
            setTimeLeft(0)
            return
        }

        if (openedCards.includes(card) || matchedCards.includes(card) || openedCards.length >= 2 || moves >= maxMoves) {
            return
        }

        const nextOpenCards = [...openedCards, card]
        setOpenCards(nextOpenCards)

        if (nextOpenCards.length === 2) {
            setMoves((previousMoves) => previousMoves + 1)
            const firstCard = cards.find((item) => item.id === nextOpenCards[0])
            const secondCard = cards.find((item) => item.id === nextOpenCards[1])

            if (firstCard.value === secondCard.value) {
                setMatchedCards([...matchedCards, ...nextOpenCards])
                setOpenCards([])
            } else {
                mismatchTimerRef.current = setTimeout(() => {
                    setOpenCards([])
                }, MISMATCH_DELAY_MS)
            }
        }
    }

    function handleNextLevel() {
        if (!isWon || level >= LEVELS.length) return

        const nextLevel = level + 1
        const nextConfig = LEVELS[nextLevel - 1]

        clearTimeout(mismatchTimerRef.current)
        deadlineRef.current = null
        setLevel(nextLevel)
        setOpenCards([])
        setMatchedCards([])
        setMoves(0)
        setCards(shuffleCards(initialCards.slice(0, nextConfig.cardCount)))
        setTimeLeft(nextConfig.durationSeconds)
        setPhase('intro')
    }

    const score = matchedCards.length / 2
    const displayScore = String(score).padStart(5, '0')
    const displayLevel = String(level).padStart(2, '0')
    const displayMoves = String(moves).padStart(2, '0')
    const isWon = matchedCards.length === cards.length
    const isLost = (timeLeft <= 0 || moves >= maxMoves) && !isWon
    const isFinished = isWon || isLost
    const remainingPercent = (timeLeft / config.durationSeconds) * 100
    const elapsedSeconds = config.durationSeconds - timeLeft

    useEffect(() => {
        if (phase !== 'playing' || isFinished) return

        const deadline = Date.now() + config.durationSeconds * 1000
        deadlineRef.current = deadline

        const updateClock = () => {
            const seconds = Math.ceil((deadline - Date.now()) / 1000)
            setTimeLeft(Math.max(0, seconds))
        }
        const timer = setInterval(updateClock, 100)
        window.addEventListener('focus', updateClock)
        document.addEventListener('visibilitychange', updateClock)

        return () => {
            clearInterval(timer)
            window.removeEventListener('focus', updateClock)
            document.removeEventListener('visibilitychange', updateClock)
            deadlineRef.current = null
        }
    }, [phase, level, isFinished, config.durationSeconds])

    useEffect(() => {
        if (isFinished) resultHeadingRef.current?.focus()
    }, [isFinished])

    return (
        <>
            <main className="game">
                <button
                    type="button"
                    className="corner-button close-button"
                    onClick={onExit}
                    disabled={isFinished}
                    aria-label="Thoát game"
                >
                    <img src="/images/button-close.png" alt="" />
                </button>

                <button
                    type="button"
                    className="corner-button sound-button"
                    aria-label="Âm thanh"
                    disabled
                    title="Âm thanh chưa được tích hợp"
                >
                    <img src="/images/button-sound.png" alt="" />
                </button>

                <p className="moves">
                    Tổng số bước: <strong>{displayMoves}</strong>
                    <span>/{maxMoves}</span>
                </p>
                <img
                    className="game-clock"
                    src="/images/clock.png"
                    alt=""
                />
                <div

                    className="progress"
                    role="progressbar"
                    aria-label="Thời gian còn lại"
                    aria-valuenow={timeLeft}
                    aria-valuemin={0}
                    aria-valuemax={config.durationSeconds}
                    aria-valuetext={`${timeLeft} giây`}
                    title={`Còn ${timeLeft} giây`}
                >
                    <div
                        className="progress-fill"
                        style={{ width: remainingPercent + '%' }}
                    />
                </div>

                <div
                    className="board"
                    style={{
                        gridTemplateColumns: `repeat(${config.columns}, 1fr)`,
                        width: config.columns === 3 ? '66%' : '89%',
                        left: config.columns === 3 ? '17%' : '5.5%',
                    }}
                >
                    {cards.map((card) => (
                        <Card
                            key={card.id}
                            card={card}
                            isOpen={
                                phase === 'intro' ||
                                openedCards.includes(card.id) ||
                                matchedCards.includes(card.id)
                            }
                            isDisabled={
                                phase !== 'playing' ||
                                isFinished ||
                                openedCards.includes(card.id) ||
                                matchedCards.includes(card.id) ||
                                openedCards.length >= 2 ||
                                moves >= maxMoves
                            }

                            onSelect={handleCardClick}
                        />
                    ))}
                </div>

                {phase === 'intro' && (
                    <div className="level-badge">
                        <span>{displayLevel}</span>
                    </div>
                )}

                <div className="game-info">
                    <p className="level">Level {displayLevel}</p>
                    <p className="score">ĐIỂM: {displayScore}</p>
                </div>
                {isFinished && (
                    <div className="result-overlay" role="dialog" aria-modal="true" aria-labelledby="result-heading">
                        <div className="result-panel">
                            <h2 id="result-heading" ref={resultHeadingRef} tabIndex={-1}>
                                {isWon
                                    ? level === LEVELS.length
                                        ? 'Đã hoàn thành cả 3 level!'
                                        : `Hoàn thành Level ${displayLevel}!`
                                    : timeLeft <= 0 ? 'Hết thời gian!' : 'Đã hết lượt!'}
                            </h2>

                            <p>Đã tìm được {score}/{cards.length / 2} cặp</p>
                            <p>Số lượt: {moves}/{maxMoves}</p>
                            <p>Thời gian đã dùng: {elapsedSeconds} giây</p>

                            {isWon && level < LEVELS.length && (
                                <button
                                    type="button"
                                    className="restart-button"
                                    onClick={handleNextLevel}
                                >
                                    Sang Level {level + 1}
                                </button>

                            )}
                            {(isLost || (isWon && level === LEVELS.length)) && (
                                <button
                                    type="button"
                                    className="restart-button"
                                    onClick={onExit}
                                >
                                    Về trang chủ
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </main>
        </>
    )
}

export default Game
