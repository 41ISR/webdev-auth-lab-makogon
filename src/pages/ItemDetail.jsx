import { Link, useNavigate, useParams } from 'react-router-dom'
import Input from '../components/Input'
import Button from '../components/Button'
import { useEffect, useState } from 'react'
import { getErrorMessage } from '../utils/getErrorMessage'
import { useUserStore } from '../store/useUserStore'
import { api } from '../api/api'
import { useItemStore } from '../store/UseItemStore'

const ItemDetail = () => {
    const {id} = useParams()
    const [item, setItem] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)
    const [bids, setBids] = useState([])
    const session = useUserStore((state) => state.session)
    const getItems =  useItemStore((state) => state.getItems)
    const navigate = useNavigate()


    const loadBids = async () => {
        try {
            const data = await api.getItemBids(id)
            setBids(data)
        } catch (error) {
            console.error(error)
        }
    }

    useEffect(() => {
        api.getItem(id)
            .then((data) => setItem(data))
            .catch((err) => setError(getErrorMessage(err)))
            .finally(() => setIsLoading(false))
        
        loadBids()
    }, [id])

    if (isLoading) return <div className='container'>Отдышка и скобочка</div>

    const handleBid = async (e) => {
        e.preventDefault()
        setError("")

        const form = e.target
        const amount = Number(form.bidInput.value)

        try {
            await api.createBid({id, amount})
            form.reset()
            const item = await api.getItem(id)
            setItem(item)
            await loadBids()
        } catch (error) {
            setError(getErrorMessage(error))
        }
    }

    const handleDelete = async () => {
        setError('')
        try {
            await api.deleteItems(id)
            await getItems()
            navigate('/')
        } catch (error) {
            setError(getErrorMessage(error))
        }
    }

    const isOwner = session?.user?.id === item.userId

    return (
        <div className="container">
            <Link to={'/'}>← Вернуться к списку товаров</Link>

            <div className="item-detail">
                <div className="item-header">
                    <div>
                        <img
                            src={item.imageUrl ?? `https://via.placeholder.com/600x400?text=${item.title}`}
                            alt={item.title}
                            className="item-image-large"
                        />
                    </div>

                    <div className="item-info">
                        <span className="item-status">{item.status}</span>

                        <h1 className="item-title-large">{item.title}</h1>

                        <div className="item-seller-info">
                            <div className="seller-avatar">{item.username.slice(0, 2).toUpperCase()}</div>
                            <div className="seller-details">
                                <div className="seller-name">
                                    {item.username}
                                </div>
                                <div className="seller-date">
                                    {new Date(item.createdAt).toLocaleString("ru-RU")}
                                </div>
                            </div>
                        </div>

                        <div className="item-description-full">
                            {item.description}
                        </div>

                        <div className="price-section">
                            <div className="starting-price">Начальная цена:</div>
                            <div className="current-price">{item.price} ₽</div>
                            <div className="highest-bid">
                                Текущая ставка: {item.highestBid ?? 'Отдышка и скобочка'}
                            </div>

                            {error && (
                                <div className='alert alert-error active'>{error}</div>
                            )}

                            <form className="bid-form" onSubmit={handleBid}>
                                <Input
                                    type="number"
                                    name="bidInput"
                                    className="bid-input"
                                    placeholder="Введите вашу ставку (мин. стоимость + 1 рубль ₽)"
                                    min={item.highestBid ?? item.price}
                                    step="100"
                                />
                                <Button type="submit" className="btn-bid">
                                    Сделать ставку
                                </Button>
                            </form>

                            {isOwner && (
                                <Button className="btn-delete" onClick={handleDelete}>
                                    Удалить товар
                                </Button>
                            )}

                        </div>
                    </div>
                </div>

                <div className="bids-section">
                    <div className="bids-header">
                        <h2 className="bids-title">История ставок</h2>
                        <span className="bids-count">{bids.length}</span>
                    </div>

                    <div className="bids-list">
                        {bids.map((el, lid) => (
                                <div key={el.id} className={`bid-item${lid === 0 ? ' highest-bid-item' : ''}`}>
                            <div className="bid-user">
                                <div className="bid-avatar">{el.username.slice(0, 2).toUpperCase()}</div>
                                <div className="bid-details">
                                    <span className="bid-username">{el.username}</span>
                                    <span className="bid-time">{new Date(el.createdAt).toLocaleString("ru-RU")}</span>
                                </div>
                                {lid === 0 && ( 
                                    <span className="highest-badge">🏆 Лидирует</span>
                                )}
                            </div>
                            <div className="bid-amount">{el.amount} ₽</div>
                        </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ItemDetail
