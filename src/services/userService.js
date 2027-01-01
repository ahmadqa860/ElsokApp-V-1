import {apiUrl, header} from '../config.json';
import {getToken, setToken, clearToken} from './tokenStorage';

function authHeaders(token) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
  };
}

export async function getUserInfo() {
  const tokenData = await getToken();
  if (tokenData) {
    const response = await fetch(`${apiUrl}/user/profile`, {
      method: 'GET',
      headers: authHeaders(tokenData),
    });
    return response.json();
  }
}

export async function getUserProducts() {
  const tokenData = await getToken();
  if (tokenData) {
    const response = await fetch(`${apiUrl}/seller-products`, {
      method: 'GET',
      headers: authHeaders(tokenData),
    });
    return response.json();
  }
}

export async function login(email, password) {
  const data = {
    email: email,
    password: password,
  };
  const tokenResponse = await fetch(`${apiUrl}/login`, {
    method: 'POST',
    headers: header,
    body: JSON.stringify(data),
  })
    .then(res => res.json())
    .then(async data => {
      if (data.error) {
        return false;
      }
      try {
        await setToken(data.success.token);
        return data.success.token;
      } catch (error) {
        return false;
      }
    })
    .catch(error => false);

  return tokenResponse;
}

export async function logout() {
  return await clearToken();
}

export async function registerUser({email, password, password_confirmation}) {
  const userData = {
    email: email,
    password: password,
    password_confirmation: password_confirmation,
  };
  const response = await fetch(`${apiUrl}/register`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  })
    .then(res => res.json())
    .then(async data => {
      if (data.errors) {
        return false;
      }
      try {
        await setToken(data.success.token);
        return true;
      } catch (error) {
        return false;
      }
    })
    .catch(e => console.log(e));

  return response;
}

export async function registerProfile(
  {identity = null, name, mobile, address, city_id},
  userType,
) {
  const userData = {
    identity: identity,
    name: name,
    mobile: mobile,
    city_id: city_id,
    address: address,
    userType: userType,
  };
  const tokenData = await getToken();

  if (tokenData) {
    const response = await fetch(`${apiUrl}/user/profile`, {
      method: 'POST',
      headers: authHeaders(tokenData),
      body: JSON.stringify(userData),
    })
      .then(res => res.json())
      .then(data => {
        if (data.errors) {
          return false;
        }
        return true;
      })
      .catch(e => false);
    return response;
  }
}

export async function addProduct(
  {imagesArray, categorie_id, product_title, product_description,product_price,device}
) {

  var bodyFormData = new FormData();


  imagesArray.forEach( (photo,index) => {
    bodyFormData.append('uploadImages'+index, {
      name: photo.fileName,
      type: photo.type,
      uri: photo.uri,
    })
  })

  bodyFormData.append('categorie_id', categorie_id);
  bodyFormData.append('product_title', product_title);
  bodyFormData.append('product_description', product_description);
  bodyFormData.append('product_price', product_price);
  bodyFormData.append('device', device);
  bodyFormData.append('imagesNumber', imagesArray.length);

  const tokenData = await getToken();

  if (tokenData) {
    const response = await fetch(`${apiUrl}/seller-products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${tokenData}`,
        Accept: 'application/json',
      },
      body: bodyFormData,
    })
      .then(res => res.json())
      .then(data => {
        if (data.errors) {
          return data.errors;
        }
        return data;
      })
      .catch(e => e);
    return response;
  }

}

export async function hasToken() {
  const token = await getToken();
  return !!token;
}

export async function deleteItem(id) {
  const tokenData = await getToken();
  if (tokenData) {
    const response = await fetch(`${apiUrl}/seller-products/delete-product/${id}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenData}`,
      },
    })
      .then(res => res)
      .then(json => json)
      .catch(err => err);

    return response;
  }
}

export default {
  login,
  registerUser,
  hasToken,
  logout,
  getUserInfo,
  getUserProducts,
  deleteItem,
  registerProfile,
  addProduct,
};
