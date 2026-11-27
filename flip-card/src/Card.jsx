function Card({ card, isOpen, onSelect, isDisabled }) {
    return (
        <button
            type="button"
            disabled={isDisabled}
            className={isOpen ? 'card is-open' : 'card'}
            onClick={() => onSelect(card.id)}
            aria-label={isOpen ? card.value : 'Thẻ đang úp'}
            aria-pressed={isOpen}
        >
            <span className="card-inner">
                <span className="card-face card-back">
                    <img src="/images/card-back.png" alt="" />
                </span>

                <span className="card-face card-front">
                    <img src={card.image} alt="" />
                </span>
            </span>
        </button>
    )
}

export default Card