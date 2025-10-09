import pytest
from fastapi import status
from sqlalchemy.orm import Session
import json

def test_save_and_get_simulation(client, test_user, db_session):
    # 注册并登录用户，获取token
    client.post("/auth/register", json=test_user)
    login_resp = client.post(
        "/auth/token",
        data={"username": test_user["email"], "password": test_user["password"]}
    )
    token = login_resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 保存一条模拟记录
    sim_data = {
        "model_type": "BlackScholes",
        "input_params": {"S": 100, "K": 100, "T": 1, "r": 0.05, "sigma": 0.2, "optionType": "call"},
        "result": {"price": 10.45, "delta": 0.63, "gamma": 0.018, "theta": -6.41, "vega": 37.52, "rho": 53.23, "currency": "EUR"},
        "label": "Test run"
    }
    save_resp = client.post("/calculator/save-simulation", json=sim_data, headers=headers)
    assert save_resp.status_code == status.HTTP_200_OK
    sim_record = save_resp.json()
    assert sim_record["model_type"] == "BlackScholes"
    assert sim_record["input_params"]["S"] == 100
    assert sim_record["result"]["currency"] == "EUR"
    assert sim_record["label"] == "Test run"

    # 获取历史模拟
    get_resp = client.get("/calculator/simulation-history", headers=headers)
    assert get_resp.status_code == status.HTTP_200_OK
    sims = get_resp.json()
    assert len(sims) >= 1
    found = any(s["id"] == sim_record["id"] for s in sims)
    assert found

    # 删除该模拟
    del_resp = client.delete(f"/calculator/simulation-history/{sim_record['id']}", headers=headers)
    assert del_resp.status_code == status.HTTP_200_OK
    # 再查应找不到
    get_resp2 = client.get("/calculator/simulation-history", headers=headers)
    sims2 = get_resp2.json()
    assert all(s["id"] != sim_record["id"] for s in sims2) 