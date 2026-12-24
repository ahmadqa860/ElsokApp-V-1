import AsyncStorage from '@react-native-async-storage/async-storage';
import {deleteItem} from '../src/services/userService';
import {apiUrl} from '../src/config.json';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

describe('deleteItem', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    global.fetch = jest.fn(() => Promise.resolve({status: 200}));
  });

  it('sends DELETE to the Laravel seller-products resource route', async () => {
    await AsyncStorage.setItem('elsok-token', 'test-token');

    const res = await deleteItem(42);

    expect(res.status).toBe(200);
    expect(global.fetch).toHaveBeenCalledTimes(1);
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe(`${apiUrl}/seller-products/42`);
    expect(url).not.toContain('delete-product');
    expect(options.method).toBe('DELETE');
    expect(options.headers).toEqual({
      Authorization: 'Bearer test-token',
      Accept: 'application/json',
    });
  });

  it('does not call the API without a stored token', async () => {
    const res = await deleteItem(42);

    expect(res).toBeUndefined();
    expect(global.fetch).not.toHaveBeenCalled();
  });
});
