import React from "react";
import FavoriteButton from "./FavoriteButton.jsx";

// import groceryimage from 'Categories/grocery/groceryImage.png'
const groceryCard = ({
  groceryIMG,
  scrapFrom,
  groceryName,
  groceryURL,
  groceryQnty,
  groceryMRP,
  groceryNewPrice,
  grocerySavedPrice,
}) => {
  const favoriteItem = {
    category: "grocery",
    title: groceryName,
    price: groceryNewPrice || groceryMRP,
    mrp: groceryMRP,
    image: groceryIMG,
    product_url: groceryURL,
    scrap_from: scrapFrom,
    meta: {
      quantity: groceryQnty,
      discount: grocerySavedPrice,
    },
  };

  return (
    <div className="w-auto p-4 border-4 border-amber-500 rounded-lg bg-white shadow-2xl hover:shadow-none">
      <div className="flex items-start justify-between gap-2 mb-2">
        <h2 className="card-title font-bold text-xl text-sky-900 text-left">{groceryName}</h2>
        <FavoriteButton item={favoriteItem} className="shrink-0" />
      </div>
      <div className="flex flex-row">

        <div className="w-2/5 border-r-2 border-amber-500">
          {groceryIMG ? (
            <img
              src={groceryIMG}
              alt="groceryImage"
              className="w-full h-auto max-h-44 object-contain"
            />
          ) : (
            <img
              src="https://img.freepik.com/premium-vector/pills-liquids-grocery-children-kawaii-doodle-flat-vector-illustration_609998-86.jpg?w=2000"
              alt="groceryImage"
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

          <div> <span className="font-medium text-sky-900">Quantity :</span> {groceryQnty}</div>
          <div> <span className="font-medium text-sky-900">MRP :</span> {groceryMRP}</div>
          <div> <span className="font-medium text-sky-900">Discount Price :</span> {groceryNewPrice}</div>
          <div> <span className="font-medium text-sky-900">You Save :</span> {grocerySavedPrice}</div>
          <a href={groceryURL} target="_blank" rel="noopener noreferrer">
            <button className="card-button mt-1 text-white p-1 rounded-lg bg-amber-500 w-36">More in Detail</button>
          </a>
        </div>
      </div>
      <div className="font-bold pt-2 text-lg text-sky-900">Groceries from {scrapFrom}</div>
    </div>
  );
};

export default groceryCard;