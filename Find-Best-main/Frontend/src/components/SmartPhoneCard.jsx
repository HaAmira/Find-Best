import React from "react";
import FavoriteButton from "./FavoriteButton.jsx";

// import groceryimage from 'Categories/grocery/groceryImage.png'
const SmartPhoneCard = ({
  scrapFrom,
  name,
  fullURL,
  image,
  price,
  SPEC_SCORE,
  Status,
  Ratings,
}) => {
  const favoriteItem = {
    category: "smartphone",
    title: name,
    price,
    mrp: null,
    image,
    product_url: fullURL,
    scrap_from: scrapFrom,
    meta: {
      ratings: Ratings,
      specScore: SPEC_SCORE,
      status: Status,
    },
  };

  return (
    <div className="w-auto p-4 border-4 border-blue-500 rounded-lg bg-white shadow-2xl hover:shadow-none">
      <div className="flex items-start justify-between gap-2 mb-2">
        <h2 className="card-title font-bold text-xl text-sky-900 text-left">{name}</h2>
        <FavoriteButton item={favoriteItem} className="shrink-0" />
      </div>
      <div className="flex flex-row">

        <div className="w-2/5 border-r-2 border-blue-500">
          {image ? (
            <img
              src={image}
              alt={name}
              className="w-full h-auto max-h-44 object-contain"
            />
          ) : (
            <img
              src="https://img.freepik.com/premium-vector/pills-liquids-grocery-children-kawaii-doodle-flat-vector-illustration_609998-86.jpg?w=2000"
              alt="placeholder"
              className="w-full h-auto max-h-44 object-contain"
            />
          )}

        </div>
        <div className="w-3/5 pt-2 ml-4 text-left">
          {/* <p className="card-description">
            <a href={groceryURL} target="_blank" rel="noopener noreferrer">
              {groceryName}
            </a>
          </p> */}

          <div> <span className="font-medium text-sky-900">SPEC SCORE :</span> {SPEC_SCORE}</div>
          <div> <span className="font-medium text-sky-900">MRP :</span> {price}</div>
          <div> <span className="font-medium text-sky-900">Status :</span> {Status}</div>
          <div> <span className="font-medium text-sky-900">Ratings :</span> {Ratings}</div>
          <a href={fullURL} target="_blank" rel="noopener noreferrer">
            <button className="card-button mt-1 text-white p-1 rounded-lg bg-blue-500 w-36">More in Detail</button>
          </a>
        </div>
      </div>
      <div className="font-bold pt-2 text-lg text-sky-900">Smartphones from {scrapFrom}</div>
    </div>
  );
};

export default SmartPhoneCard;