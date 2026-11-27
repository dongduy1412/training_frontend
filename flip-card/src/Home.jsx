import './Home.css'

function Home({ onPlay }) {
    return (
        <main className="game home">
            <section className="home-info">
                <h2>Level 1</h2>
                <p>Xin chào, Duy Đông</p>
                <p>Lượt chơi còn lại: 03</p>
                <p>Điểm của bạn: 0000</p>
            </section>

            <div className="home-actions">
                <button type="button" className="home-button" disabled>
                    THÊM LƯỢT
                </button>

                <button
                    type="button"
                    className="home-button home-play"
                    onClick={onPlay}
                >
                    CHƠI NGAY
                </button>
            </div>

            <div className="home-links">
                <button type="button" disabled>GIỎ QUÀ</button>
                <button type="button" disabled>XẾP HẠNG</button>
                <button type="button" disabled>HƯỚNG DẪN</button>
            </div>
        </main>
    )
}

export default Home