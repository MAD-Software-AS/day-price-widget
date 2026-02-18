import BookingList from '../../domains/Booking/components/BookingList/BookingList'
import Loading from '../../components/Loading'
import React from 'react'
import SalonSelect from '../../domains/Salon/components/SalonSelect'
import useWidgetContext from '../../contexts/Widget/useWidgetContext'

const Widget: React.FC<{ isSection?: boolean }> = ({ isSection }) => {
  const { availabilities, selectedSalon, loading, chainDayPrice } =
    useWidgetContext()

  const onCloseClick = () => {
    document
      .querySelector('mad-widget')
      ?.shadowRoot?.getElementById('mad-widget-container')
      ?.remove()
  }

  const bookings = selectedSalon ? availabilities?.[selectedSalon] || [] : []

  if (loading) {
    return (
      <div style={{ display: 'flex', flex: 1, justifyContent: 'center' }}>
        <Loading />
      </div>
    )
  }

  return (
    <>
      <div
        style={!isSection ? { padding: '0 12px' } : undefined}
        className="widget-header"
      >
        <div>
          <SalonSelect />
        </div>
        {!isSection ? (
          <button
            id="widget-close-button"
            className="widget-close-button"
            onClick={onCloseClick}
          >
            Lukke
          </button>
        ) : null}
      </div>
      <div className={isSection ? 'section-content' : 'widget-content'}>
        <BookingList bookings={bookings} bookingName={chainDayPrice?.name} />
      </div>
    </>
  )
}

export default Widget
